<script setup lang="ts">
import { computed, useAttrs, useId, useSlots, type ButtonHTMLAttributes, type FunctionalComponent } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import Badge from '../Badge/Badge.vue';
import Link from '../Link/Link.vue';
import styles from '@orvain/styles/components/Switch/Switch.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "✅ Active" axis — colour treatment when checked. `ink` (code only) is the dark track of
 *  the progress cards: a faint ink wash when off, the inverse surface when on. `inverse` (code only) is the same
 *  switch on a dark band that flips in dark mode: a faint light wash when off, the light ink when on.
 *  `inverseOnDark` (code only) is that switch on a surface that is dark in both themes (the agents' ink bar). */
export type SwitchIntent = 'grey' | 'brand' | 'ink' | 'inverse' | 'inverseOnDark';

/** Side of the track the `label` sits on. */
export type SwitchLabelPlacement = 'start' | 'end';

/** Figma "Size" axis — md = Medium 44×24, sm = Small 36×20, xs = x-Small 29×16. `2xs` (code only) is 26×16 for toolbars. */
export type SwitchSize = 'md' | 'sm' | 'xs' | '2xs';

/** How the switch is drawn. `default` is the Figma Switch/Toggle. `settings` (code only) is the
 *  switch of the website settings blocks: an ink-wash off track, a brand on track, a bold tick / cross
 *  in the thumb, a thumb that stretches while pressed and a gap-and-ring focus. */
export type SwitchAppearance = 'default' | 'settings';

/** Where the `label` goes. `inside`: drawn inside the button, beside the track (one control named by
 *  its text). `beside`: a `<label>` next to the switch, with the optional sub-label, badge,
 *  description and link (Figma "Switch/Toggle Label"; formerly `SwitchWithLabel`). */
export type SwitchLabelLayout = 'inside' | 'beside';

/** Pill colours of the `badge`: `brand` (Figma) or `neutral` grey. */
export type SwitchBadgeTone = 'brand' | 'neutral';

export interface SwitchProps {
  /** Controlled checked state. Use with `update:checked` via v-model:checked. */
  checked?: boolean;
  /** Uncontrolled initial checked state. Ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "✅ Active" — colour treatment when checked (default 'grey'). */
  intent?: SwitchIntent;
  /** Figma "Size" — md (44×24, default) | sm (36×20) | xs (29×16). */
  size?: SwitchSize;
  /** Figma "☄️ Icon" — render the ×/✓ glyph inside the thumb. */
  icon?: boolean;
  /** Figma "Rings" variant — halo around the track (same look as focus). */
  rings?: boolean;
  /** Off track in a light brand tint instead of grey (website settings rows). */
  offTint?: boolean;
  /** Read-only: looks disabled (Figma "Read-Only") but stays focusable and
   *  announces its state; click / Space / Enter don't toggle. */
  readOnly?: boolean;
  /** How the switch is drawn: the Figma switch (default) or the website settings switch (`settings`,
   *  always shows the tick / cross). Sizes md and sm. */
  appearance?: SwitchAppearance;
  /** A change is being saved: the thumb spins, `aria-busy` is set and clicks don't toggle
   *  (`click` still fires). The thumb stays where it went. */
  busy?: boolean;
  /** Required and on: a lock in the thumb; focusable, `aria-disabled`, clicks don't toggle
   *  (`click` still fires, so the page can say why). */
  locked?: boolean;
  /** Refusal shake: the switch nudges side to side (0.36s) each time this turns on. */
  nudge?: boolean;
  /** With the `aria-disabled` attribute (which keeps the switch focusable but stops it toggling;
   *  `click` still fires): the setting rests (paused) and keeps its value, so the switch dims to 45%
   *  instead of taking the disabled look. */
  rest?: boolean;
  /** Label text. With `labelLayout="inside"` (default) it is drawn inside the button, beside the
   *  track (one switch named by its text). With `labelLayout="beside"` it is the title of a
   *  `<label>` next to the switch. Use the `label` slot for rich content. */
  label?: string;
  /** Which side of the track the `label` sits on. Default `start` inside (label, then track) and
   *  `end` beside (switch, then label). */
  labelPlacement?: SwitchLabelPlacement;
  /** Where the label goes (see `SwitchLabelLayout`). `beside` is chosen automatically when
   *  `subLabel`, `badge`, `description`, `linkLabel` (or their slots) or `inline` is set. */
  labelLayout?: SwitchLabelLayout;
  /** Beside layout: parenthetical sub-label next to the title. */
  subLabel?: string;
  /** Beside layout: a small pill after the title (Figma "New"). */
  badge?: string;
  /** Beside layout: pill colours, `brand` (default) or `neutral`. */
  badgeTone?: SwitchBadgeTone;
  /** Beside layout: a paragraph under the title that describes the switch (`aria-describedby`). */
  description?: string;
  /** Beside layout: a link under the description (emits `linkClick`). Hidden while disabled. */
  linkLabel?: string;
  /** Beside layout: when set the link is an `<a>` with this href, else a button. */
  linkHref?: string;
  /** Beside layout: one wrapping row (switch, title and pill flow on a line). The pill sits
   *  outside the label, so it is not part of the switch's name. No description or link. */
  inline?: boolean;
  disabled?: boolean;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  /** Forwarded to the underlying <button name="…">. */
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<SwitchProps>(), {
  /* Opt out of Vue's absent-Boolean → false cast so an unset `checked`
     stays undefined and the switch runs uncontrolled (defaultChecked). */
  checked: undefined,
  defaultChecked: false,
  intent:    'grey',
  size:      'md',
  icon:      false,
  rings:     false,
  offTint:   false,
  readOnly:  false,
  appearance: 'default',
  busy:      false,
  locked:    false,
  nudge:     false,
  rest:      false,
  label: undefined,
  labelPlacement: undefined,
  labelLayout: undefined,
  badgeTone: 'brand',
  inline:    false,
  disabled:  false,
});
// Attrs go on the button, or on the row in the beside layout (the name always on the button).
defineOptions({ inheritAttrs: false });
const slots = useSlots();
defineSlots<{
  /** Rich label content; overrides the `label` prop. */
  label?(): unknown;
  /** Beside layout: overrides `subLabel`. */
  subLabel?(): unknown;
  /** Beside layout: overrides `badge`. */
  badge?(): unknown;
  /** Beside layout: overrides `description`; still linked through `aria-describedby`. */
  description?(): unknown;
  /** Beside layout: overrides `linkLabel`. */
  linkLabel?(): unknown;
}>();
const { ariaLabel, restAttrs } = useAriaLabel();
const attrs = useAttrs();

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'linkClick', event: MouseEvent): void;
}>();

const [isChecked, setChecked] = useControllableState<boolean>({
  value: () => props.checked,
  defaultValue: props.defaultChecked,
  onChange: (next) => {
    emit('update:checked', next);
    emit('checkedChange', next);
  },
  name: 'Switch checked',
});

const hasLabel = computed(() => props.label != null || !!slots.label);
const hasDescriptionContent = computed(() => props.description != null || !!slots.description);
const hasBadge = computed(() => props.badge != null || !!slots.badge);
const hasLink = computed(() => props.linkLabel != null || !!slots.linkLabel);
const beside = computed(
  () =>
    props.labelLayout === 'beside' ||
    (props.labelLayout == null &&
      (props.subLabel != null || !!slots.subLabel || hasBadge.value || hasDescriptionContent.value || hasLink.value || props.inline)),
);
const inside = computed(() => hasLabel.value && !beside.value);
const placement = computed(() => props.labelPlacement ?? (beside.value ? 'end' : 'start'));
const settings = computed(() => props.appearance === 'settings');
/* Focusable but inert: aria-disabled, or a lock (always aria-disabled). */
const ariaDisabledOn = computed(() => props.locked || attrs['aria-disabled'] === true || attrs['aria-disabled'] === 'true' || attrs['aria-disabled'] === '');

const generated = useId();
const buttonId = computed(() => props.id ?? (beside.value ? `${generated}-stl` : undefined));
const hasDescription = computed(() => beside.value && hasDescriptionContent.value && !props.inline);
const descriptionId = computed(() => (hasDescription.value ? `${buttonId.value}-description` : undefined));
/* Figma omits the link in the Disabled state, but keeps it in Read-Only. */
const showLink = computed(() => !props.disabled && !props.inline && hasLink.value);
const badgeIntent = computed(() => (props.disabled ? 'disabled' : props.badgeTone === 'neutral' ? 'neutral' : 'brand'));

const INTENT_CLASS: Record<SwitchIntent, string | undefined> = {
  grey:  styles.intentGrey,
  brand: styles.intentBrand,
  ink:   styles.intentInk,
  inverse: styles.intentInverse,
  inverseOnDark: styles.intentInverseOnDark,
};

const rootClass = computed(() =>
  clsx(
    styles.root,
    isChecked.value && styles.checked,
    (isChecked.value || props.intent === 'ink' || props.intent === 'inverse' || props.intent === 'inverseOnDark') && INTENT_CLASS[props.intent],
    inside.value && styles.withLabel,
    (props.disabled || (ariaDisabledOn.value && !props.locked && !settings.value && !props.rest)) && styles.disabled,
    (props.readOnly || (props.locked && !settings.value)) && styles.readOnly,
    props.rings && styles.rings,
    props.offTint && styles.offTint,
    settings.value && styles.settings,
    props.busy && styles.busy,
    props.locked && styles.locked,
    props.rest && styles.rest,
    props.nudge && styles.nudge,
  ),
);

function handleClick(event: MouseEvent) {
  /* Read-only, locked, aria-disabled and busy stay in the tab order but never toggle. */
  if (props.readOnly || ariaDisabledOn.value || props.busy) {
    event.preventDefault();
    return;
  }
  if (event.defaultPrevented || props.disabled) return;
  setChecked(!isChecked.value);
}

function onLinkClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('linkClick', event);
}

type ButtonBindings = Pick<
  ButtonHTMLAttributes,
  'name' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'id'
>;
function buttonBindings(): ButtonBindings & Record<string, unknown> {
  return {
    ...(beside.value ? {} : restAttrs()),
    name: props.name,
    'aria-label': ariaLabel.value,
    'aria-labelledby': props.ariaLabelledby,
    'aria-describedby': props.ariaDescribedby ?? descriptionId.value,
    id: buttonId.value,
  };
}

/** Renders its children with no element of its own (the bare switch has no wrapper). */
const Pass: FunctionalComponent = (_props, { slots }) => slots.default?.();

/** The beside layout's row takes the attrs (class, data-*, listeners); none without it. */
function wrapperBindings(): Record<string, unknown> {
  if (!beside.value) return {};
  return {
    ...restAttrs(),
    class: clsx(
      styles.field,
      hasDescription.value && styles.fieldDescribed,
      props.inline && styles.fieldInline,
      props.disabled && styles.fieldDisabled,
      restAttrs().class as string | undefined,
    ),
    'data-right-switch': placement.value === 'start' || undefined,
    'data-readonly': props.readOnly || undefined,
    'aria-disabled': props.disabled || undefined,
  };
}

/** Inner ✓ glyph — Figma export (Icons/check, viewBox 8×8, 0.533 line). */
const CHECK_PATHS = ['M1.66667 4.4L3.41667 6L6.33333 2'];

/** Inner × glyph — Figma export (Icons/close, viewBox 8×8, 0.533 line). */
const X_PATHS = ['M5.5 2.5L2.5 5.5', 'M5.5 5.5L2.5 2.5'];

/** Settings glyphs (viewBox 10×10): cross, tick and lock. */
const S_OFF = 'M3.2 3.2l3.6 3.6M6.8 3.2L3.2 6.8';
const S_ON = 'M2.4 5.3l1.8 1.8 3.5-3.9';
const LOCK_SHACKLE = 'M3.7 4.7V3.8a1.3 1.3 0 0 1 2.6 0v.9';

const glyphPaths = computed(() => (isChecked.value ? CHECK_PATHS : X_PATHS));
</script>

<template>
  <component :is="beside ? 'div' : Pass" v-bind="wrapperBindings()">
    <component :is="beside ? 'span' : Pass" v-bind="beside ? { class: styles.fieldSlot } : {}">
      <button
        type="button"
        role="switch"
        v-bind="buttonBindings()"
        :class="rootClass"
        :aria-checked="isChecked"
        :aria-readonly="readOnly || undefined"
        :aria-disabled="ariaDisabledOn || undefined"
        :aria-busy="busy || undefined"
        :disabled="disabled || undefined"
        :data-state="isChecked ? 'on' : 'off'"
        :data-intent="intent"
        :data-size="size"
        :data-icon="icon || settings || undefined"
        :data-readonly="readOnly || undefined"
        :data-appearance="settings ? 'settings' : undefined"
        :data-label-placement="inside ? placement : undefined"
        @click="handleClick"
      >
        <template v-if="inside">
          <span :class="styles.labelText"><slot name="label">{{ label }}</slot></span>
          <span :class="styles.track">
            <span :class="styles.thumb" aria-hidden="true">
              <svg
                v-if="icon && !busy && !locked"
                :class="styles.glyph"
                viewBox="0 0 8 8"
                fill="none"
                stroke="currentColor"
                stroke-width="0.533333"
                stroke-linecap="round"
                stroke-linejoin="round"
                focusable="false"
                aria-hidden="true"
              >
                <path v-for="d in glyphPaths" :key="d" :d="d" vector-effect="non-scaling-stroke" />
              </svg>
              <span v-else-if="busy" :class="styles.spin" />
              <svg v-else-if="locked" :class="[styles.glyph, styles.lockGlyph]" viewBox="0 0 10 10" focusable="false" aria-hidden="true">
                <rect x="2.6" y="4.7" width="4.8" height="3.4" rx=".9" />
                <path :d="LOCK_SHACKLE" />
              </svg>
            </span>
          </span>
        </template>
        <span v-else :class="styles.thumb" aria-hidden="true">
          <template v-if="settings">
            <svg :class="[styles.sGlyph, styles.sOff]" viewBox="0 0 10 10" focusable="false" aria-hidden="true"><path :d="S_OFF" /></svg>
            <svg :class="[styles.sGlyph, styles.sOn]" viewBox="0 0 10 10" focusable="false" aria-hidden="true"><path :d="S_ON" /></svg>
            <svg :class="[styles.sGlyph, styles.sLock]" viewBox="0 0 10 10" focusable="false" aria-hidden="true">
              <rect x="2.6" y="4.7" width="4.8" height="3.4" rx=".9" />
              <path :d="LOCK_SHACKLE" />
            </svg>
            <SpinnerInline type="ring" :size="12" :class="styles.spin" aria-hidden="true" />
          </template>
          <span v-else-if="busy" :class="styles.spin" />
          <svg v-else-if="locked" :class="[styles.glyph, styles.lockGlyph]" viewBox="0 0 10 10" focusable="false" aria-hidden="true">
            <rect x="2.6" y="4.7" width="4.8" height="3.4" rx=".9" />
            <path :d="LOCK_SHACKLE" />
          </svg>
          <svg
            v-else-if="icon"
            :class="styles.glyph"
            viewBox="0 0 8 8"
            fill="none"
            stroke="currentColor"
            stroke-width="0.533333"
            stroke-linecap="round"
            stroke-linejoin="round"
            focusable="false"
            aria-hidden="true"
          >
            <path v-for="d in glyphPaths" :key="d" :d="d" vector-effect="non-scaling-stroke" />
          </svg>
        </span>
      </button>
    </component>
    <div v-if="beside" :class="styles.fieldContent">
      <div :class="styles.fieldText">
        <!-- A button is a labelable element, so `for` both names the switch and forwards title
             clicks to it; read-only, locked and disabled switches ignore them. -->
        <label :for="buttonId" :class="styles.fieldTitle">
          <span :class="styles.fieldLabel"><slot name="label">{{ label }}</slot></span>
          <span v-if="subLabel != null || $slots.subLabel" :class="styles.fieldSubLabel">
            <slot name="subLabel">{{ subLabel }}</slot>
          </span>
          <Badge v-if="hasBadge && !inline" :class="styles.fieldBadge" :intent="badgeIntent" appearance="lighter" size="2xs" pill>
            <slot name="badge">{{ badge }}</slot>
          </Badge>
        </label>
        <p v-if="hasDescription" :id="descriptionId" :class="styles.fieldDescription">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
      <!-- The same parts as CheckboxWithLabel's row: a standalone Link (an `<a>` with `href`, else a button) and a 2xs pill Badge. -->
      <Link
        v-if="showLink"
        :class="styles.fieldLink"
        variant="standalone"
        tone="muted"
        underline="always"
        leading-icon="none"
        trailing-icon="none"
        v-bind="linkHref != null ? { href: linkHref } : {}"
        @click="onLinkClick"
      >
        <slot name="linkLabel">{{ linkLabel }}</slot>
      </Link>
    </div>
    <Badge v-if="beside && hasBadge && inline" :class="styles.fieldBadge" :intent="badgeIntent" appearance="lighter" size="2xs" pill>
      <slot name="badge">{{ badge }}</slot>
    </Badge>
  </component>
</template>
