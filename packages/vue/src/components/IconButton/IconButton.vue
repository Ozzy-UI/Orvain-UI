<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconCheck, type IconSource } from '@orvain/icons';
import { enCommon } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import FlatButton, { type FlatButtonBadgeTone, type FlatButtonIntent, type FlatButtonSize, type FlatButtonSurface } from '../FlatButton/FlatButton.vue';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import Tooltip from '../Tooltip/Tooltip.vue';
import { useCopyDone } from '../../internal/useCopyDone';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/IconButton/IconButton.module.css';

/**
 * Box size in px, on the Button scale plus 20, 28 and 36. The glyph grows with it (12 / 14 / 15 / 16 / 17 / 18 / 19 / 20).
 * 44 is the touch-target step. 54 (code only) is the pill-field plus. 26 and 30 (with 28) are the round boxes of the
 * agent blocks' controls: with `intent` and `shape="round"` they keep the glyph at its own size. 16 is the mini box for a
 * clear or remove button inside a label or a tag.
 */
export type IconButtonSize = 16 | 20 | 24 | 26 | 28 | 30 | 32 | 36 | 40 | 44 | 48 | 54;

/**
 * A FlatButton size name ('2xs' 24 · '3xs' 28 · 'xs' 32 · 'xsm' 36 · 'sm' 40 · '44' · 'md' 48 · 'lg' 60 · 'xl' 72): the icon
 * button takes the box, radius, glyph slot, colours and focus ring of a FlatButton of that size and priority, so it sits
 * beside one as its icon-only twin. Tertiary keeps its own smaller box ('md' 44, 'lg' 48, 'xl' 42), as FlatButton does.
 */
export type IconButtonMatchSize = FlatButtonSize;

/**
 * The priority, named as on FlatButton: `tertiary` (default) is the quiet glyph with a wash on hover, `secondary` adds the
 * hairline, `primary` is the solid fill and `soft` the grey fill. Extras for a photo or a band: `frosted` is a translucent
 * white chip for photos (white focus ring, dark gap); `glass` is the dark counterpart, a 16% white wash with a blur and a
 * white glyph; `veil` is the frosted chip that follows the theme (a wash of the page surface, primary glyph). `inverse` is
 * a quiet button for a band that uses surface-inverse (black in light mode, white in dark mode): glyph, wash and ring
 * flip with the band. `plain`, `outlined` and `solid` are the old names of tertiary, secondary and primary.
 */
export type IconButtonLook = 'primary' | 'secondary' | 'tertiary' | 'soft' | 'frosted' | 'glass' | 'veil' | 'inverse' | IconButtonLegacyLook;

/** @deprecated The old names: `plain` is `tertiary`, `outlined` is `secondary`, `solid` is `primary`. They keep working. */
export type IconButtonLegacyLook = 'plain' | 'outlined' | 'solid';

/**
 * The colours of a FlatButton of the same priority: `neutral`, `brand`, `ink`, `success`, `warning`, `error`, `inverse`
 * (a band on surface-inverse, at full strength, the flat button's ring) or `inverseOnDark` (a surface dark in both themes).
 */
export type IconButtonIntent = FlatButtonIntent;

/** `raised`: a white face and a light border on a tinted block. `ink`: the agent blocks' ink header or band. Secondary and tertiary only (`default`: neither). */
export type IconButtonSurface = FlatButtonSurface;

/** `rounded` (default): the Button radius for the size. `round`: a full circle. */
export type IconButtonShape = 'rounded' | 'round';

/** Forced visual state for docs and regression; the real :hover / :active / :focus-visible also apply. */
export type IconButtonState = 'default' | 'hover' | 'focused' | 'pressed';

/**
 * IconButton — the button that holds one icon. A native `<button>`: Enter and
 * Space activate it (WAI-ARIA button pattern). It shows no text, so always give
 * it an accessible name with the `aria-label` attribute (React types it as required).
 * Its looks are FlatButton's priorities; with `intent` or a named `size` it is
 * FlatButton's icon-only twin, drawn with the same stylesheet.
 */
export interface IconButtonProps {
  /** The glyph: a definition (`iconClose`) or an icon name. */
  icon?: IconSource;
  /** A px box (default 32), or a FlatButton size name to match a FlatButton of that size. */
  size?: IconButtonSize | IconButtonMatchSize;
  /** Default `tertiary`. */
  look?: IconButtonLook;
  /**
   * Draws the icon button with a FlatButton's colours for this intent and priority, so it matches the FlatButtons beside
   * it (a named `size` alone means `neutral`). Primary, secondary, tertiary and soft only.
   */
  intent?: IconButtonIntent;
  /** With a FlatButton match: `raised` (a white face on a tinted block) or `ink` (the agent blocks' ink band). */
  surface?: IconButtonSurface;
  /** Default `rounded`. */
  shape?: IconButtonShape;
  /** Forced visual state. */
  state?: IconButtonState;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  /**
   * For presets (EditorIconButton): draws none of the button's own look, so
   * the caller's class and default slot supply it. The element, its name,
   * `type` and `disabled` behave the same. Leave it off in app code.
   */
  unstyled?: boolean;
  /**
   * The disabled look on a button that stays focusable: sets `aria-disabled` instead of `disabled`, keeps it in the Tab
   * order and swallows the click, so a tooltip or a screen reader can still reach it.
   */
  softDisabled?: boolean;
  /** A brief confirmation (copied, saved): the glyph swaps to a tick and the button takes the success tone. Hold it for a moment, then turn it off. */
  done?: boolean;
  /** With a FlatButton match: renders a link (`<a href>`) for an action that navigates. */
  href?: string;
  /** With a FlatButton match: an unread count on the corner (0 hides it). */
  count?: number;
  /** With `count`: the highest number shown; above it reads "<countMax>+" (default 99). */
  countMax?: number;
  /** With a FlatButton match: a dot on the corner with no number. */
  dot?: boolean;
  /** Colour of the `count` / `dot` mark (default `error`). */
  badgeTone?: FlatButtonBadgeTone;
  /**
   * Makes it a copy button: a click puts this text on the clipboard (a function is read at click time), the glyph
   * swaps to a tick for a moment (the one copy time, 1.6s) and "Copied" is announced politely. `@click` still runs.
   */
  copy?: string | (() => string) | undefined;
  /** With `copy`: the words announced (and shown in the tip) after copying. A function gets the copied text. Default "Copied". */
  copiedLabel?: string | ((value: string) => string) | undefined;
  /** With `copy`: a small dark "Copied" tip above the button while the tick shows. */
  copyTip?: boolean | undefined;
  /** With `copy`: `false` leaves the announcement to the caller (a block that says more). Default `true`. */
  copyAnnounce?: boolean | undefined;
}

const props = withDefaults(defineProps<IconButtonProps>(), {
  size: 32,
  look: 'tertiary',
  intent: undefined,
  surface: undefined,
  shape: 'rounded',
  state: 'default',
  disabled: false,
  type: 'button',
  icon: undefined,
  unstyled: false,
  softDisabled: false,
  done: false,
  href: undefined,
  count: undefined,
  countMax: undefined,
  dot: false,
  badgeTone: undefined,
  copy: undefined,
  copiedLabel: undefined,
  copyTip: false,
  copyAnnounce: true,
});

const emit = defineEmits<{
  /** With `copy`: after the text went to the clipboard. */
  copied: [value: string];
}>();

const slots = defineSlots<{
  /** Replaces the glyph (with `unstyled`, the button's whole content). */
  default?(): unknown;
}>();

const SIZE_GLYPH: Record<IconButtonSize, number> = { 16: 12, 20: 12, 24: 14, 26: 14, 28: 15, 30: 15, 32: 16, 36: 17, 40: 18, 44: 19, 48: 20, 54: 22 };

/** The flat priority each look draws as, when the icon button matches a FlatButton. */
const FLAT_VARIANT = { primary: 'primary', solid: 'primary', secondary: 'secondary', outlined: 'secondary', tertiary: 'tertiary', plain: 'tertiary', soft: 'soft' } as const;

/** A px box on the FlatButton scale, by name. */
const FLAT_SIZE: Partial<Record<IconButtonSize, FlatButtonSize>> = { 24: '2xs', 28: '3xs', 32: 'xs', 36: 'xsm', 40: 'sm', 44: '44', 48: 'md' };

const lookClass: Record<IconButtonLook, string | undefined> = {
  primary: styles.lookSolid,
  secondary: styles.lookOutlined,
  tertiary: undefined,
  soft: styles.lookSoft,
  frosted: styles.lookFrosted,
  glass: styles.lookGlass,
  veil: styles.lookVeil,
  inverse: styles.lookInverse,
  plain: undefined,
  outlined: styles.lookOutlined,
  solid: styles.lookSolid,
};

const stateClass: Record<Exclude<IconButtonState, 'default'>, string | undefined> = {
  hover: styles.stateHover,
  focused: styles.stateFocused,
  pressed: styles.statePressed,
};

const variant = computed(() => FLAT_VARIANT[props.look as keyof typeof FLAT_VARIANT]);
/* With an intent, a surface or a FlatButton size name, the icon button is FlatButton's icon-only twin. */
const matched = computed(
  () => !props.unstyled && !!variant.value && (props.intent !== undefined || (props.surface !== undefined && props.surface !== 'default') || typeof props.size === 'string'),
);
/* A round 26 / 28 / 30 box is FlatButton's roundSize: the glyph keeps its own size. */
const roundSize = computed(() =>
  props.shape === 'round' && (props.size === 26 || props.size === 28 || props.size === 30) ? props.size : undefined,
);
const flatSize = computed(() => (roundSize.value !== undefined ? undefined : typeof props.size === 'string' ? props.size : FLAT_SIZE[props.size]));
const box = computed(() => (typeof props.size === 'number' ? props.size : 32));
const t = useMessages(enCommon);
const copied = useCopyDone();
const isCopy = computed(() => props.copy !== undefined);
const shownDone = computed(() => props.done || copied.done.value);
const note = computed(() => {
  if (!copied.done.value) return '';
  const l = props.copiedLabel;
  return typeof l === 'function' ? l(copied.value.value) : (l ?? t('common.copied'));
});

/* softDisabled keeps the button focusable (aria-disabled, not `disabled`): swallow the click here. */
function onClick(e: MouseEvent) {
  if (props.softDisabled && !props.disabled) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return;
  }
  if (props.copy !== undefined) {
    const value = typeof props.copy === 'function' ? props.copy() : props.copy;
    copied.copy(value);
    emit('copied', value);
  }
}
</script>

<template>
  <FlatButton
    v-if="matched"
    :variant="variant"
    :intent="intent ?? 'neutral'"
    :surface="surface ?? 'default'"
    :size="flatSize"
    :round-size="roundSize"
    :pill="shape === 'round' && roundSize === undefined"
    icon-only
    :state="state"
    :soft-disabled="softDisabled"
    :done="done"
    :disabled="disabled"
    :type="type"
    :href="href"
    :count="count"
    :count-max="countMax"
    :dot="dot"
    :badge-tone="badgeTone"
    :copy="copy"
    :copied-label="copiedLabel"
    :copy-announce="copyAnnounce"
    @copied="(v: string) => emit('copied', v)"
  >
    <template v-if="slots.default || icon" #swapSoloIcon>
      <slot><IconBase :icon="done ? iconCheck : icon" :size="typeof size === 'number' ? SIZE_GLYPH[size] : 16" aria-hidden="true" /></slot>
    </template>
  </FlatButton>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    :data-size="unstyled ? undefined : box"
    :aria-disabled="softDisabled && !disabled ? true : undefined"
    :class="unstyled ? undefined : clsx(
      styles.root,
      lookClass[look],
      shape === 'round' && styles.shapeRound,
      state !== 'default' && stateClass[state],
      softDisabled && !disabled && styles.disabled,
      shownDone && styles.done,
      isCopy && styles.copy,
    )"
    @click="onClick"
  >
    <slot v-if="unstyled" />
    <span v-else :class="styles.glyph" aria-hidden="true">
      <slot>
        <template v-if="isCopy">
          <IconBase :icon="icon" :size="SIZE_GLYPH[box as IconButtonSize] ?? 16" aria-hidden="true" :class="styles.icon" :data-hidden="shownDone ? '' : undefined" />
          <IconBase :icon="iconCheck" :size="SIZE_GLYPH[box as IconButtonSize] ?? 16" aria-hidden="true" :class="styles.icon" :data-hidden="shownDone ? undefined : ''" />
        </template>
        <IconBase v-else :icon="icon" :size="SIZE_GLYPH[box as IconButtonSize] ?? 16" aria-hidden="true" />
      </slot>
    </span>
    <template v-if="isCopy">
      <Tooltip v-if="copyTip && note" :class="styles.copyTip" theme="dark" size="2xs" placement="bottom-center" aria-hidden="true">{{ note }}</Tooltip>
      <VisuallyHidden v-if="copyAnnounce" role="status">{{ note }}</VisuallyHidden>
    </template>
  </button>
</template>
