<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, useAttrs, useId, type StyleValue } from 'vue';
import { clsx } from 'clsx';
import Checkbox from '../Checkbox/Checkbox.vue';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import Badge from '../Badge/Badge.vue';
import base from '@orvain/styles/internal/SelectionCard.module.css';
import styles from '@orvain/styles/components/CheckboxCard/CheckboxCard.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { checkboxInputAttrsKey } from '../../internal/checkboxInputAttrs';

export type CheckboxCardType = 'basic' | 'avatars' | 'logos';
export type CheckboxCardIntent = 'neutral' | 'brand';
/** Code only. `default` = the Figma bordered card; `soft` = fills, no border
 *  (a grey card, a light brand tint when checked, a grey read-only card, a
 *  dashed outline at full colour with a purple dot badge when disabled);
 *  `row` = a plain list row (no border or fill at rest, a grey wash on hover,
 *  a light brand tint when checked, an 18px box). */
export type CheckboxCardAppearance = 'default' | 'soft' | 'row';
/** Side of the card the checkbox sits on. Figma draws it at the end. */
export type CheckboxCardCheckboxPlacement = 'start' | 'end';
/** Figma "🖱️ State" axis. Every state draws the real <Checkbox> on the
 *  right; read-only and disabled show it read-only / disabled. */
export type CheckboxCardState =
  | 'default'
  | 'hover'
  | 'active'
  | 'readOnly'
  | 'disabled';

export interface CheckboxCardProps {
  /** Figma "🧩 Type" — Basic (text only), Avatars (48px slot),
   *  Logos (40px slot). */
  type?: CheckboxCardType;
  /** Figma "🎯 Intent" — the accent of the Active (checked) state:
   *  Neutral = strong border + neutral box, Brand = brand border + `brand` box. */
  intent?: CheckboxCardIntent;
  /** Code only — `soft`: fills instead of borders, for cards in a grid (the
   *  Checkbox blocks). Disabled reads as locked: a dashed outline, full-colour
   *  text and a purple dot badge. Defaults to `default` (the Figma card). */
  appearance?: CheckboxCardAppearance;
  /** Side of the card the checkbox sits on. Defaults to `end` (Figma). Code only. */
  checkboxPlacement?: CheckboxCardCheckboxPlacement;
  /** Figma "🌙 Curved Radius=Yes" — outer radius 12 → 24. */
  curvedRadius?: boolean;
  /** Figma "🖱️ State=Read Only" — the read-only surface and a read-only box
   *  (focusable, never toggles); body text keeps its colours. */
  readOnly?: boolean;
  /** Figma "🖱️ State=Disabled" — a disabled box and dimmed body text. */
  disabled?: boolean;
  /** Primary label text — Figma "editLabel" (FieldLabel title). */
  label?: string;
  subLabel?: string;
  /** Inline pill (a Badge) at the end of the title row. */
  badge?: string;
  /** Description beneath the title (FieldLabel's hint line). */
  description?: string;
  /** Controlled checked (v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Render the underlying input in the mixed/indeterminate state. */
  indeterminate?: boolean;
  /** Error state: the error border on the card and the box, `aria-invalid`. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the description (a FieldHintText). Marks the card `invalid`
   *  and joins `aria-describedby`. The `errorText` slot overrides it. */
  errorText?: string;
  /** Red asterisk after the title (FieldLabel); also sets `required` on the input. */
  required?: boolean;
  /** Muted "(Optional)" after the title (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** Forwarded to the <input>. */
  name?: string;
  value?: string | number;
  id?: string;
  ariaLabelledby?: string;
}

const props = withDefaults(defineProps<CheckboxCardProps>(), {
  type: 'basic',
  intent: 'neutral',
  appearance: 'default',
  checkboxPlacement: 'end',
  curvedRadius: false,
  readOnly: false,
  disabled: false,
  // `undefined` (not Vue's implicit boolean `false`) so an absent `checked`
  // falls back to `defaultChecked` instead of forcing the box unchecked.
  checked: undefined,
  defaultChecked: false,
  indeterminate: false,
  invalid: false,
  error: false,
  required: false,
  optional: false,
});
const { ariaLabel } = useAriaLabel();
// As React: `class` and `style` style the card; every other attr lands on the input.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const rootStyle = computed(() => attrs.style as StyleValue);
provide(
  checkboxInputAttrsKey,
  computed(() =>
    Object.fromEntries(
      Object.entries(attrs).filter(([k]) => !['class', 'style', 'aria-label', 'aria-describedby'].includes(k)),
    ),
  ),
);

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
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
  /** Overrides `errorText`; still marks the card invalid. */
  errorText?(): unknown;
  /** Custom media for Type=Avatars (e.g. <Avatar/>). Falls back to empty. */
  avatar?(): unknown;
  /** Custom media for Type=Logos (e.g. an SVG icon). Falls back to empty. */
  logo?(): unknown;
  /** Code only. Content between the text and the checkbox (a value, a price). */
  trailing?(): unknown;
  /** Code only. Content under the row, inside the card (a slider that folds open once the card
   *  is ticked). It is not part of the click target: its own controls work as usual. */
  body?(): unknown;
}>();

const generated = useId();
const inputId = computed(() => props.id ?? `orvain-checkbox-card-${generated}`);
const hasDescription = computed(() => props.description != null || !!slots.description);
const hasError = computed(() => props.errorText != null || !!slots.errorText);
const descriptionId = computed(() =>
  hasDescription.value ? `${inputId.value}-description` : undefined,
);
const errorId = computed(() => (hasError.value ? `${inputId.value}-error` : undefined));
const titleId = computed(() => `${inputId.value}-title`);
const describedBy = computed(
  () =>
    [descriptionId.value, errorId.value, attrs['aria-describedby'] as string | undefined]
      .filter(Boolean)
      .join(' ') || undefined,
);
const isInvalid = computed(() => props.invalid || props.error || hasError.value);

const nonInteractive = computed(() => props.disabled || props.readOnly);
// CSS reads `data-state` literally — emit kebab-case to match the
// `.root[data-state='read-only']` selector in the module.
const stateAttr = computed<'disabled' | 'read-only' | undefined>(() => {
  if (props.disabled) return 'disabled';
  if (props.readOnly) return 'read-only';
  return undefined;
});

// `exactOptionalPropertyTypes` forbids passing `undefined` to optional props,
// so build the bound prop bag conditionally and let v-bind drop absent keys.
const checkboxBindings = computed(() => {
  const bag: Record<string, unknown> = {
    id: inputId.value,
    hitArea: 'container',
    size: props.appearance === 'row' ? 18 : 16,
    brand: props.intent === 'brand',
    defaultChecked: props.defaultChecked,
    indeterminate: props.indeterminate,
    invalid: isInvalid.value,
    disabled: props.disabled,
    readOnly: props.readOnly,
    required: props.required,
  };
  if (props.checked !== undefined) bag.checked = props.checked;
  if (props.name !== undefined) bag.name = props.name;
  if (props.value !== undefined) bag.value = props.value;
  if (ariaLabel.value !== undefined) bag['aria-label'] = ariaLabel.value;
  if (props.ariaLabelledby !== undefined) bag.ariaLabelledby = props.ariaLabelledby;
  if (describedBy.value !== undefined) bag.ariaDescribedby = describedBy.value;
  return bag;
});

// Read-Only: focusable but not toggleable (APG) — never report a state it never takes.
function onUpdate(value: boolean) {
  if (props.readOnly) return;
  emit('update:checked', value);
  emit('checkedChange', value);
}

function onChange(event: Event) {
  if (props.readOnly) return;
  emit('change', event);
}

// The input covers the whole card (Checkbox hitArea="container"), so a
// pointer click anywhere toggles it. A click dispatched on the card's own
// text (assistive tech, scripts) is passed on to the input too; the title
// <label for> and the input handle their own.
const rootEl = ref<HTMLElement | null>(null);
function onRootClick(event: Event) {
  const target = event.target as Element | null;
  if (!target || target.closest('input, label, a, button, [data-card-body]')) return;
  const input = rootEl.value?.querySelector<HTMLInputElement>('input[type="checkbox"]');
  input?.focus();
  input?.click();
}
onMounted(() => rootEl.value?.addEventListener('click', onRootClick));
onBeforeUnmount(() => rootEl.value?.removeEventListener('click', onRootClick));
</script>

<template>
  <div
    ref="rootEl"
    :class="clsx(base.root, styles.root, ($attrs.class as string) || undefined)"
    :style="rootStyle"
    :data-type="type"
    :data-intent="intent"
    :data-appearance="appearance === 'default' ? undefined : appearance"
    :data-checkbox-placement="checkboxPlacement === 'start' ? 'start' : undefined"
    :data-curved="curvedRadius || undefined"
    :data-state="stateAttr"
    :data-interactive="nonInteractive ? undefined : true"
    :data-invalid="isInvalid || undefined"
    :aria-disabled="disabled || undefined"
  >
    <div :class="clsx(base.content, styles.content)">
      <span
        v-if="type === 'avatars' && $slots.avatar"
        :class="clsx(base.media, styles.media)"
        aria-hidden="true"
      >
        <slot name="avatar" />
      </span>
      <span
        v-else-if="type === 'logos' && $slots.logo"
        :class="clsx(base.media, styles.media)"
        aria-hidden="true"
      >
        <slot name="logo" />
      </span>

      <div :class="base.text">
        <FieldLabel
          :class="styles.header"
          :html-for="inputId"
          :label-id="titleId"
          :required="required"
          :optional="optional"
          v-bind="optionalText != null ? { optionalText } : {}"
          :hint-id="descriptionId"
        >
          <template #label
            ><slot name="label">{{ label }}</slot
            ><span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"
              ><slot name="subLabel">{{ subLabel }}</slot></span
            ></template
          >
          <template v-if="badge != null || $slots.badge" #action>
            <Badge
              :intent="disabled ? 'disabled' : 'brand'"
              appearance="soft"
              size="2xs"
              pill
            >
              <slot name="badge">{{ badge }}</slot>
            </Badge>
          </template>
          <template v-if="hasDescription" #hint><slot name="description">{{ description }}</slot></template>
        </FieldLabel>
        <FieldHintText v-if="hasError" :id="errorId" state="error">
          <template #hint><slot name="errorText">{{ errorText }}</slot></template>
        </FieldHintText>
      </div>
    </div>
    <div v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></div>
    <!-- The real Checkbox in every state: Read-Only stays focusable but can't
         be toggled (APG); Disabled is natively disabled. Name = the title
         <label>; the description and error are linked via aria-describedby. -->
    <Checkbox
      :class="styles.checkbox"
      v-bind="checkboxBindings"
      @update:checked="onUpdate"
      @change="onChange"
    />
    <div v-if="$slots.body" :class="styles.body" data-card-body=""><slot name="body" /></div>
  </div>
</template>
