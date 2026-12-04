<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue';
import { clsx } from 'clsx';
import { iconKbdChevronDown, type IconDefinition } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { defaultFieldHeight, type FieldHeight } from '@orvain/utils';
import styles from '@orvain/styles/components/FieldTrigger/FieldTrigger.module.css';

/**
 * @deprecated Use a pixel height: `xs` = `40`, `sm` = `48`, `md` = `60`, `lg` = `68`
 * (the same fields).
 */
export type FieldTriggerSize = 'xs' | 'sm' | 'md' | 'lg';

/** Field height in px: the text-field scale (32 / 36 / 40 / 44 / 48 / 60) plus 68. */
export type FieldTriggerHeight = FieldHeight | 68;

/** `field` (default): the text field's box. `compact`: Figma "Compact Dropdowns for
 *  Inputfield [1.0]" (4837:4381): a 40px borderless flag · text · arrow chip
 *  that sizes to its content (at least 152px), as PhoneNumberField embeds it. */
export type FieldTriggerLook = 'field' | 'compact';

/** Validation state — tints the border, which survives hover, open and focus. */
export type FieldTriggerState = 'default' | 'error' | 'success' | 'warning';

/** Forces an interaction look (Storybook / regression); real pointer and
 *  keyboard interaction drive the same visuals. `active` is the open look. */
export type FieldTriggerForcedState = 'hover' | 'active' | 'focused';

/** The kind of panel the trigger opens (`aria-haspopup`). */
export type FieldTriggerPopup = 'dialog' | 'menu' | 'listbox' | 'grid' | 'tree';

export interface FieldTriggerProps {
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48`, `60` or `68`.
   *  The names `xs` (40), `sm` (48), `md` (60) and `lg` (68) still work but are deprecated.
   *  With `look="compact"` a pixel height sizes the chip to the field beside it (default 40). */
  size?: FieldTriggerHeight | FieldTriggerSize;
  /** `field` (default) or `compact` (the borderless 40px chip of Compact Field Dropdown). */
  look?: FieldTriggerLook;
  /** The picked value (or use the `value` slot). Empty shows `placeholder`. */
  value?: string | number | null;
  /** Text shown while there is no value (or use the `placeholder` slot). */
  placeholder?: string;
  /** Show the trailing chevron. Default `true`. */
  chevron?: boolean;
  /** Chevron glyph. Default: Figma's Dropdown Input chevron at its 1.5px stroke. */
  chevronIcon?: IconDefinition;
  /** Overrides forwarded to the chevron `<Icon>`. */
  chevronIconProps?: Partial<IconProps>;
  /** `aria-haspopup`: what the trigger opens. Default `dialog`. `false` leaves it out, for a
   *  trigger that unfolds content in place (no popup). */
  haspopup?: FieldTriggerPopup | false;
  /** `aria-expanded`; also turns the chevron. Leave unset when nothing tracks it. */
  expanded?: boolean;
  /** Id of the panel; written to `aria-controls` while `expanded`. */
  controls?: string;
  /** Validation state. Default `default`. */
  state?: FieldTriggerState;
  /** Full-radius field. */
  pill?: boolean;
  /** Figma xs drop shadow. */
  shadow?: boolean;
  /** Read-only look, as Input's: the read-only surface and content colours, no hover or open fill. The trigger stays focusable; the caller decides whether it still opens. */
  readOnly?: boolean;
  /** Forces the hover / open / focused look. */
  forcedState?: FieldTriggerForcedState;
  /** `inverted` sits on an ink bar: a soft light wash, no line, light text. Default `default`. */
  tone?: 'default' | 'inverted';
}

const props = withDefaults(defineProps<FieldTriggerProps>(), {
  size: undefined,
  look: 'field',
  chevron: true,
  haspopup: 'dialog',
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so
  // aria-expanded is only written when the caller tracks it.
  expanded: undefined,
  state: 'default',
  pill: false,
  shadow: false,
  readOnly: false,
  tone: 'default',
});

const slots = defineSlots<{
  /** Replaces the built-in leading icon · text · chevron row. */
  default?(): unknown;
  /** 20px glyph before the text (Figma "Leading Icon"). */
  leadingIcon?(): unknown;
  /** The picked value; wins over the `value` prop. */
  value?(): unknown;
  placeholder?(): unknown;
  /** Content after the text (key caps, a count); it follows the chevron when both show. */
  trailing?(): unknown;
}>();

const el = ref<HTMLButtonElement | null>(null);
defineExpose({ el, focus: (options?: Parameters<HTMLElement['focus']>[0]) => el.value?.focus(options) });

const sizeClass: Record<FieldTriggerSize | FieldTriggerHeight, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: undefined,
  lg: styles.sizeLg,
  32: styles.size32,
  36: styles.size36,
  40: styles.sizeXs,
  44: styles.size44,
  48: styles.sizeSm,
  60: undefined,
  68: styles.sizeLg,
};

const stateClass: Record<FieldTriggerState, string | undefined> = {
  default: undefined,
  error: styles.error,
  success: styles.success,
  warning: styles.warning,
};

const forcedClass: Record<FieldTriggerForcedState, string | undefined> = {
  hover: styles.forcedHover,
  active: styles.forcedActive,
  focused: styles.forcedFocused,
};

// A function, not a computed: slot presence isn't reactive, but the template
// re-runs whenever the parent passes new slots.
const isEmpty = () => !slots.value && (props.value == null || props.value === '');

// Naming: prefer `aria-labelledby` pointing at a visible field label. An
// `aria-label` (a field label that is not on screen) is kept, but while the
// built-in row shows text the button is named by that text first and the label
// second (`aria-labelledby="<text> <self>"`, e.g. "Select a date Event date"),
// so the name starts with what is visible (WCAG 2.5.3). A caller that sets
// another `role` (e.g. `combobox`) keeps its `aria-label` as is. Functions, not
// computeds: $attrs and slot presence aren't reactive.
const attrs = useAttrs();
const generated = useId();
const buttonId = () => (attrs.id as string | undefined) ?? `field-trigger-${generated}`;
const textId = () => `${buttonId()}-text`;
const hasText = () =>
  isEmpty() ? !!slots.placeholder || (props.placeholder != null && props.placeholder !== '') : true;
const nameFromText = () =>
  attrs['aria-label'] != null &&
  attrs['aria-labelledby'] == null &&
  attrs.role == null &&
  !slots.default &&
  hasText();

const classes = computed(() =>
  clsx(
    styles.root,
    props.look === 'compact'
      ? [styles.lookCompact, typeof props.size === 'number' && props.size !== 68 && styles[`compact${props.size}`]]
      : sizeClass[props.size ?? defaultFieldHeight],
    stateClass[props.state],
    props.pill && styles.pill,
    props.shadow && styles.shadow,
    props.readOnly && styles.readonly,
    props.forcedState && forcedClass[props.forcedState],
    props.tone === 'inverted' && styles.inverted,
  ),
);
</script>

<template>
  <button
    :id="nameFromText() ? buttonId() : undefined"
    ref="el"
    type="button"
    :class="classes"
    data-field-box=""
    :data-readonly="readOnly ? '' : undefined"
    :data-look="look === 'field' ? undefined : look"
    :aria-haspopup="haspopup || undefined"
    :aria-expanded="expanded"
    :aria-controls="expanded ? controls : undefined"
    :aria-labelledby="nameFromText() ? `${textId()} ${buttonId()}` : undefined"
  >
    <slot>
      <span v-if="$slots.leadingIcon" :class="styles.leadingIcon" aria-hidden="true">
        <slot name="leadingIcon" />
      </span>
      <span :id="nameFromText() ? textId() : undefined" :class="clsx(styles.text, isEmpty() && styles.placeholder)">
        <slot v-if="isEmpty()" name="placeholder">{{ placeholder }}</slot>
        <slot v-else name="value">{{ value }}</slot>
      </span>
      <span v-if="chevron" :class="styles.chevron" aria-hidden="true">
        <IconBase
          :icon="chevronIcon ?? iconKbdChevronDown"
          :size="look === 'compact' ? 16 : 18"
          :stroke-width="chevronIcon ? undefined : look === 'compact' ? 1 : 4 / 3"
          :class="styles.chevronGlyph"
          v-bind="chevronIconProps ?? {}"
        />
      </span>
      <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
    </slot>
  </button>
</template>
