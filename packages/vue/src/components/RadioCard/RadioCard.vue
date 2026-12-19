<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, useAttrs, useId, type StyleValue } from 'vue';
import { clsx } from 'clsx';
import Radio from '../Radio/Radio.vue';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import Badge from '../Badge/Badge.vue';
import { RADIO_GROUP_KEY } from '../RadioGroup/context';
import base from '@orvain/styles/internal/SelectionCard.module.css';
import styles from '@orvain/styles/components/RadioCard/RadioCard.module.css';

export type RadioCardType = 'basic' | 'avatars' | 'logos';
export type RadioCardIntent = 'neutral' | 'brand';
/** Code only. `default` = the Figma bordered card with the 16px Radio; `soft` = the radio
 *  blocks' card: fills, no border, the 18px filled-dot Radio (a grey card, a light brand
 *  tint when chosen, a grey read-only card, a quiet outline when disabled). */
/** `row` = a plain list row: no border and no fill at rest, a grey wash on hover, a light brand
 *  tint when chosen, tighter padding, the 18px filled-dot Radio. */
/** `tile` = a compact centred tile (a seat, a size): a grey fill at rest, the solid brand fill
 *  when chosen, a quiet outline when disabled; the circle is never drawn. */
export type RadioCardAppearance = 'default' | 'soft' | 'row' | 'tile';
/** Side of the card the radio sits on. Figma draws it at the end. */
export type RadioCardRadioPlacement = 'start' | 'end';
/** Figma "🖱️ State" axis. Every state draws the real <Radio>; read-only and disabled
 *  show it read-only / disabled. */
export type RadioCardState = 'default' | 'hover' | 'active' | 'readOnly' | 'disabled';

export interface RadioCardProps {
  /** Figma "🧩 Type" — Basic (text only), Avatars (48px slot), Logos (40px slot). */
  type?: RadioCardType;
  /** Figma "🎯 Intent" — the accent of the Active (chosen) state. */
  intent?: RadioCardIntent;
  /** Code only — `soft`: the radio blocks' card (fills, the 18px filled-dot Radio). */
  appearance?: RadioCardAppearance;
  /** Code only, with `appearance="row"`: `neutral` marks the chosen row with a grey fill (blue stays on the radio). Defaults to `brand`, the light blue tint. */
  chosen?: 'brand' | 'neutral';
  /** Side of the card the radio sits on. Defaults to `end` (Figma). Code only. */
  radioPlacement?: RadioCardRadioPlacement;
  /** Code only. `false` leaves the radio circle undrawn (the chosen fill marks the card); the
   *  input still covers the card, so pointer, keyboard and screen readers are unchanged. */
  mark?: boolean;
  /** Figma "🌙 Curved Radius=Yes" — outer radius 12 → 24. */
  curvedRadius?: boolean;
  /** Figma "🖱️ State=Read Only" — the read-only surface and a read-only radio
   *  (focusable, never selected); body text keeps its colours. */
  readOnly?: boolean;
  /** Figma "🖱️ State=Disabled" — a disabled radio and dimmed body text. */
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
  /** Error state: the error border on the card and the radio (pair with `errorText`). */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the description (a FieldHintText). The `errorText` slot overrides it. */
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

const props = withDefaults(defineProps<RadioCardProps>(), {
  type: 'basic',
  intent: 'neutral',
  appearance: 'default',
  chosen: 'brand',
  radioPlacement: 'end',
  mark: true,
  curvedRadius: false,
  readOnly: false,
  disabled: false,
  checked: undefined,
  defaultChecked: false,
  invalid: false,
  error: false,
  required: false,
  optional: false,
});
// As React: `class` and `style` style the card; every other attr lands on the input.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const rootStyle = computed(() => attrs.style as StyleValue);
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => !['class', 'style', 'aria-describedby'].includes(k))),
);

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
}>();

const slots = defineSlots<{
  label?(): unknown;
  subLabel?(): unknown;
  badge?(): unknown;
  description?(): unknown;
  errorText?(): unknown;
  avatar?(): unknown;
  logo?(): unknown;
  /** Code only — under the title and description, in the text column (a feature list). */
  default?(): unknown;
  /** Code only — between the text and the radio (a price). */
  trailing?(): unknown;
}>();

const group = inject(RADIO_GROUP_KEY, null);
const generated = useId();
const inputId = computed(() => props.id ?? `orvain-radio-card-${generated}`);
const hasDescription = computed(() => props.description != null || !!slots.description);
const hasError = computed(() => props.errorText != null || !!slots.errorText);
const descriptionId = computed(() => (hasDescription.value ? `${inputId.value}-description` : undefined));
const errorId = computed(() => (hasError.value ? `${inputId.value}-error` : undefined));
const titleId = computed(() => `${inputId.value}-title`);
const describedBy = computed(
  () =>
    [descriptionId.value, errorId.value, attrs['aria-describedby'] as string | undefined]
      .filter(Boolean)
      .join(' ') || undefined,
);
const isInvalid = computed(
  () => props.invalid || props.error || hasError.value || (group?.invalid?.value ?? false),
);
const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));
const isReadOnly = computed(() => props.readOnly || (group?.readOnly?.value ?? false));
const isRequired = computed(() => props.required || (group?.required?.value ?? false));
const soft = computed(() => props.appearance === 'soft');
const row = computed(() => props.appearance === 'row');
const stateAttr = computed<'disabled' | 'read-only' | undefined>(() => {
  if (isDisabled.value) return 'disabled';
  if (isReadOnly.value) return 'read-only';
  return undefined;
});

const radioBindings = computed(() => {
  const bag: Record<string, unknown> = {
    ...inputAttrs.value,
    id: inputId.value,
    hitArea: 'container',
    size: soft.value || row.value ? 18 : 16,
    brand: props.intent === 'brand' || soft.value || row.value,
    defaultChecked: props.defaultChecked,
    invalid: isInvalid.value,
    disabled: isDisabled.value,
    readOnly: isReadOnly.value,
    required: isRequired.value,
  };
  if (props.checked !== undefined) bag.checked = props.checked;
  if (props.name !== undefined) bag.name = props.name;
  if (props.value !== undefined) bag.value = props.value;
  if (props.ariaLabelledby !== undefined) bag.ariaLabelledby = props.ariaLabelledby;
  if (describedBy.value !== undefined) bag.ariaDescribedby = describedBy.value;
  return bag;
});

function onUpdate(value: boolean) {
  emit('update:checked', value);
  emit('checkedChange', value);
}

// The input covers the whole card (Radio hitArea="container"), so a pointer
// click anywhere selects it. A click dispatched on the card's own text
// (assistive tech, scripts) is passed on to the input too.
const rootEl = ref<HTMLElement | null>(null);
function onRootClick(event: Event) {
  const target = event.target as Element | null;
  if (!target || target.closest('input, label, a, button')) return;
  const input = rootEl.value?.querySelector<HTMLInputElement>('input[type="radio"]');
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
    :data-chosen="chosen === 'neutral' ? 'neutral' : undefined"
    :data-mark="mark ? undefined : 'false'"
    :data-radio-placement="radioPlacement === 'start' ? 'start' : undefined"
    :data-curved="curvedRadius || undefined"
    :data-state="stateAttr"
    :data-interactive="isDisabled || isReadOnly ? undefined : true"
    :data-invalid="isInvalid || undefined"
    :aria-disabled="isDisabled || undefined"
  >
    <div :class="base.content">
      <span v-if="type === 'avatars' && $slots.avatar" :class="clsx(base.media, styles.media)" aria-hidden="true">
        <slot name="avatar" />
      </span>
      <span v-else-if="type === 'logos' && $slots.logo" :class="clsx(base.media, styles.media)" aria-hidden="true">
        <slot name="logo" />
      </span>
      <div :class="base.text">
        <FieldLabel
          :class="styles.header"
          :html-for="inputId"
          :label-id="titleId"
          :required="isRequired"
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
              :intent="isDisabled ? 'disabled' : 'brand'"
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
        <slot />
      </div>
    </div>
    <div v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></div>
    <!-- The real Radio in every state: Read-Only stays focusable but is never
         selected; Disabled is natively disabled. -->
    <Radio
      :class="styles.radio"
      v-bind="radioBindings"
      @update:checked="onUpdate"
      @change="(e: Event) => emit('change', e)"
    />
  </div>
</template>
