<script setup lang="ts">
import { computed } from 'vue';
import Switch from '../Switch/Switch.vue';
import type { SwitchProps, SwitchSize, SwitchBadgeTone } from '../Switch/Switch.vue';
import type { SwitchIntent } from '../Switch';

/** @deprecated Use `SwitchBadgeTone`. */
export type SwitchWithLabelBadgeTone = SwitchBadgeTone;

/** @deprecated Use `Switch` with `labelLayout="beside"` (or any of `description`, `subLabel`,
 *  `badge`, `linkLabel`, `inline`). */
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
  /** Figma "↔️ Right/Left Switch=Yes" — flips Switch to the right side (Switch `labelPlacement="start"`). */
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

/**
 * @deprecated Merged into `Switch`: use `<Switch label-layout="beside" label="…" description="…" />`.
 * This wrapper renders exactly that and stays for existing imports.
 */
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

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'linkClick', event: MouseEvent): void;
}>();

defineSlots<{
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

// `exactOptionalPropertyTypes` forbids passing `undefined` to optional props,
// so build the bound prop bag conditionally and let v-bind drop absent keys.
const switchBindings = computed(() => {
  const bag: Record<string, unknown> = {
    labelLayout: 'beside',
    labelPlacement: props.rightSwitch ? 'start' : 'end',
    badgeTone: props.badgeTone,
    inline: props.inline,
    defaultChecked: props.defaultChecked,
    intent: props.intent,
    icon: props.icon,
    rings: props.rings,
    offTint: props.offTint,
    disabled: props.disabled,
    readOnly: props.readOnly,
  };
  for (const k of ['label', 'subLabel', 'badge', 'description', 'linkLabel', 'linkHref', 'checked', 'size', 'id', 'ariaLabelledby'] as const) {
    if (props[k] !== undefined) bag[k] = props[k];
  }
  return { ...bag, ...(props.switchToggleProps ?? {}) };
});
</script>

<template>
  <Switch
    v-bind="switchBindings"
    @update:checked="(v: boolean) => emit('update:checked', v)"
    @checked-change="(v: boolean) => emit('checkedChange', v)"
    @link-click="(e: MouseEvent) => emit('linkClick', e)"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template v-if="$slots.subLabel" #subLabel><slot name="subLabel" /></template>
    <template v-if="$slots.badge" #badge><slot name="badge" /></template>
    <template v-if="$slots.description" #description><slot name="description" /></template>
    <template v-if="$slots.linkLabel" #linkLabel><slot name="linkLabel" /></template>
  </Switch>
</template>
