<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import { iconArrowLeft, iconArrowRight, iconArrowUpRight, iconChevronDown, iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { enCommon, titleWhenCut } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import { useMessages } from '../../internal/useMessages';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { slotText } from '../../internal/slotContent';
import inline from '@orvain/styles/components/InlineLink/InlineLink.module.css';
import standalone from '@orvain/styles/components/Link/Link.module.css';
import mirror from '@orvain/styles/components/Icon/IconBase.module.css';

/**
 * `inline` sits inside a line of text and takes its sentence's line height (sign-in and
 * legal lines, card footers). `standalone` is the 16px link box with a padded hit area
 * and a focus outline (banner and toast actions, "Read reviews", mega-menu links).
 */
export type LinkVariant = 'inline' | 'standalone';
/**
 * `ink` primary text · `muted` secondary text that darkens on hover · `brand`, `success`,
 * `warning`, `error` · `inverse` on ink or dark surfaces. `placeholder` is Figma's
 * "Place-Holder" row of the standalone set (white on dark, pressed dims to the disabled
 * grey); inline draws it as `inverse`.
 */
export type LinkTone = 'ink' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | 'inverse' | 'placeholder';
/** Text size in px, or `inherit` to follow the sentence. Inline defaults to 13, standalone to 16. */
export type LinkSize = 12 | 13 | 14 | 16 | 'inherit';
/**
 * A drawn icon, or `none`. `chevron` is the Figma link chevron, `arrow` nudges 2px on
 * hover (inline), `external` marks a link that opens a new tab, `disclosure` is a down
 * chevron that turns over while the link is `expanded`. Fill the `leadingIcon` /
 * `trailingIcon` slot to draw your own.
 */
export type LinkIconName = 'none' | 'chevron' | 'arrow' | 'external' | 'disclosure';
export type LinkIcon = LinkIconName;
/** `always` underlined, or `hover`: underlined on hover and keyboard focus only. `menu` (inline only) is the
 *  solid underline of a word that opens a menu or an editor: hover, or `aria-expanded`, washes the word.
 *  `dotted` is the old name of `menu` (deprecated; it never drew dots). */
export type LinkUnderline = 'always' | 'hover' | 'menu' | 'dotted';
/** Forced visual state — for docs / visual tests only, not product code. */
export type LinkState = 'default' | 'hover' | 'focused' | 'pressed' | 'visited';

/**
 * Link — one text link in two presets. `variant="inline"` (default) sits in a line of
 * text: underline always on, hover and pressed turn the underline to the text colour,
 * keyboard focus shows the blue ring. `variant="standalone"` is the 16px link box:
 * chevrons either side, underline on hover (or always, with a hover surface), a focus
 * outline in the tone's colour. With `href` it is a real `<a>`; without, a `<button>`.
 */
export interface LinkProps {
  /** Sets the defaults: `inline` (default) or `standalone`. */
  variant?: LinkVariant;
  /** Default `ink` inline, `muted` standalone. */
  tone?: LinkTone;
  size?: LinkSize;
  /** Default `none` inline, `chevron` standalone. The `leadingIcon` slot draws your own. */
  leadingIcon?: LinkIcon;
  /** Default `none` inline (`external` when `external` is set), `chevron` standalone. The `trailingIcon` slot draws your own. */
  trailingIcon?: LinkIcon;
  /** Default `always` inline, `hover` standalone. Standalone `always` also draws a hover surface behind the box. */
  underline?: LinkUnderline;
  /**
   * Opens in a new tab: adds `target="_blank"`, `rel="noopener noreferrer"`, the
   * external icon and a visually hidden "(opens in a new tab)". Links only.
   */
  external?: boolean;
  /**
   * Makes the link a disclosure (it unfolds content in place): sets `aria-expanded`, and the trailing icon
   * defaults to the `disclosure` chevron, which turns over while open. Standalone also drops its leading
   * chevron and washes on hover instead of underlining. Pair it with `aria-controls`.
   */
  expanded?: boolean;
  disabled?: boolean;
  state?: LinkState;
  /** With `href` it renders a real `<a href>`; without, a `<button>`. */
  href?: string;
  /** Anchor only. */
  target?: string;
  /** Anchor only. */
  rel?: string;
  /** Button only. */
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<LinkProps>(), {
  variant: 'inline',
  tone: undefined,
  size: undefined,
  leadingIcon: undefined,
  trailingIcon: undefined,
  underline: undefined,
  external: false,
  // Explicit `undefined` stops Vue's boolean casting (absent → false): only a bound `expanded` makes a disclosure.
  expanded: undefined,
  disabled: false,
  state: 'default',
  href: undefined,
  target: undefined,
  rel: undefined,
  type: 'button',
});

defineSlots<{
  default?(): unknown;
  leadingIcon?(): unknown;
  trailingIcon?(): unknown;
}>();

const emit = defineEmits<{
  click: [event: MouseEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
  mousedown: [event: MouseEvent];
  mouseup: [event: MouseEvent];
}>();

const slots = useSlots();
const t = useMessages(enCommon);
const { ariaLabel } = useAriaLabel();

/* ── inline ─────────────────────────────────────────────────────────────── */
const inlineSize: Record<string, string | undefined> = {
  '12': inline.size12,
  '13': inline.size13,
  '14': inline.size14,
  '16': inline.size16,
  inherit: inline.sizeInherit,
};
const inlineTone: Record<LinkTone, string | undefined> = {
  ink: inline.toneInk,
  muted: inline.toneMuted,
  brand: inline.toneBrand,
  success: inline.toneSuccess,
  warning: inline.toneWarning,
  error: inline.toneError,
  inverse: inline.toneInverse,
  placeholder: inline.toneInverse,
};
const inlineState: Record<Exclude<LinkState, 'default'>, string | undefined> = {
  hover: inline.stateHover,
  focused: inline.stateFocused,
  pressed: inline.statePressed,
  visited: inline.stateVisited,
};

/* ── standalone ─────────────────────────────────────────────────────────── */
/* 16 is the box's own size, so it adds no class. */
const standaloneSize: Record<string, string | undefined> = {
  '12': standalone.size12,
  '13': standalone.size13,
  '14': standalone.size14,
  '16': undefined,
  inherit: standalone.sizeInherit,
};
const standaloneTone: Record<LinkTone, string | undefined> = {
  muted: undefined,
  ink: standalone.intentInk,
  inverse: standalone.intentInverseOnDark,
  brand: standalone.intentBrand,
  success: standalone.intentSuccess,
  warning: standalone.intentWarning,
  error: standalone.intentError,
  placeholder: standalone.intentPlaceholder,
};
const standaloneState: Record<Exclude<LinkState, 'default'>, string | undefined> = {
  hover: standalone.stateHover,
  focused: standalone.stateFocused,
  pressed: standalone.statePressed,
  visited: undefined,
};

const isInline = computed(() => props.variant === 'inline');
const isLink = computed(() => props.href !== undefined);
const opensNewTab = computed(() => isLink.value && props.external);
const isDisclosure = computed(() => props.expanded !== undefined);
const lead = computed<LinkIconName>(() => props.leadingIcon ?? (isInline.value || isDisclosure.value ? 'none' : 'chevron'));
const trail = computed<LinkIconName>(
  () => props.trailingIcon ?? (opensNewTab.value ? 'external' : isDisclosure.value ? 'disclosure' : isInline.value ? 'none' : 'chevron'),
);

const classes = computed(() =>
  isInline.value
    ? clsx(
        inline.root,
        inlineSize[String(props.size ?? 13)],
        inlineTone[props.tone ?? 'ink'],
        props.underline === 'hover' && inline.underlineHover,
        (props.underline === 'menu' || props.underline === 'dotted') && inline.underlineMenu,
        props.disabled && inline.disabled,
        props.state !== 'default' && inlineState[props.state],
      )
    : clsx(
        standalone.button,
        standaloneTone[props.tone ?? 'muted'],
        (props.underline ?? 'hover') === 'always' && standalone.underline,
        props.size !== undefined && standaloneSize[String(props.size)],
        isDisclosure.value && standalone.disclosure,
        props.disabled && standalone.disabled,
        props.state !== 'default' && standaloneState[props.state],
      ),
);

/* Inline glyphs, as definitions. */
function inlineGlyph(name: LinkIconName, leading: boolean) {
  if (name === 'disclosure') return iconChevronDown;
  if (name === 'chevron') return leading ? iconChevronLeft : iconChevronRight;
  if (name === 'arrow') return leading ? iconArrowLeft : iconArrowRight;
  return iconArrowUpRight;
}
function inlineGlyphClass(name: LinkIconName, leading: boolean) {
  return clsx(
    inline.glyph,
    leading && inline.glyphLeading,
    name === 'external' ? inline.glyphExternal : !leading && name === 'arrow' && inline.glyphArrow,
    name === 'disclosure' && standalone.iconDisclosure,
  );
}

/* Plain label text (a text-only default slot): it ends in "…" when cut, and its full text is the tooltip. */
function labelText(): string | undefined {
  const nodes = slots.default?.();
  if (!nodes) return undefined;
  return slotText(nodes as never)?.trim() || undefined;
}

function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('click', event);
}
function onFocus(event: FocusEvent) { emit('focus', event); }
function onBlur(event: FocusEvent) { emit('blur', event); }
function onKeydown(event: KeyboardEvent) { emit('keydown', event); }
function onMousedown(event: MouseEvent) {
  if (props.disabled) return;
  emit('mousedown', event);
}
function onMouseup(event: MouseEvent) {
  if (props.disabled) return;
  emit('mouseup', event);
}
</script>

<!-- Disabled link: drop href (not followable) but keep the link role. -->
<template>
  <component
    :is="isLink ? 'a' : 'button'"
    :class="classes"
    :type="isLink ? undefined : type"
    :href="isLink && !disabled ? href : undefined"
    :target="isLink ? (opensNewTab ? '_blank' : target) : undefined"
    :rel="isLink ? (opensNewTab ? 'noopener noreferrer' : rel) : undefined"
    :role="isLink && disabled ? 'link' : undefined"
    :aria-disabled="disabled || undefined"
    :aria-expanded="expanded"
    :aria-label="ariaLabel"
    :tabindex="disabled ? -1 : undefined"
    @click="onClick"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
    @mousedown="onMousedown"
    @mouseup="onMouseup"
  >
    <template v-if="isInline">
      <span v-if="$slots.leadingIcon" :class="[inline.glyph, inline.glyphLeading]" aria-hidden="true"><slot name="leadingIcon" /></span>
      <span v-else-if="lead !== 'none'" :class="inlineGlyphClass(lead, true)" aria-hidden="true">
        <IconBase :icon="inlineGlyph(lead, true)" :size="16" aria-hidden="true" />
      </span>
      <slot />
      <span v-if="$slots.trailingIcon" :class="inline.glyph" aria-hidden="true"><slot name="trailingIcon" /></span>
      <span v-else-if="trail !== 'none'" :class="inlineGlyphClass(trail, false)" aria-hidden="true">
        <IconBase :icon="inlineGlyph(trail, false)" :size="16" aria-hidden="true" />
      </span>
      <span v-if="opensNewTab" :class="inline.srOnly"> {{ t('common.opensInNewTab') }}</span>
    </template>
    <template v-else>
      <span v-if="$slots.leadingIcon || lead !== 'none'" :class="[standalone.iconSlot, !$slots.leadingIcon && lead === 'disclosure' && standalone.iconDisclosure]" aria-hidden="true">
        <slot name="leadingIcon">
          <!-- Figma chevron: 12-unit viewBox, 0.8 stroke (≈1.9px at 28px), round caps. -->
          <svg v-if="lead === 'chevron'" :class="mirror.mirrorRtl" width="28" height="28" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M7 3.5L4.854 5.646a.5.5 0 000 .708L7 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <IconBase v-else :icon="lead === 'disclosure' ? iconChevronDown : lead === 'arrow' ? iconArrowLeft : iconArrowUpRight" :size="16" />
        </slot>
      </span>
      <span :class="[standalone.label, labelText() && standalone.labelText]" @pointerenter="titleWhenCut"><slot /></span>
      <span v-if="$slots.trailingIcon || trail !== 'none'" :class="[standalone.iconSlot, !$slots.trailingIcon && trail === 'disclosure' && standalone.iconDisclosure]" aria-hidden="true">
        <slot name="trailingIcon">
          <svg v-if="trail === 'chevron'" :class="mirror.mirrorRtl" width="28" height="28" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M5 3.5L7.146 5.646a.5.5 0 010 .708L5 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <IconBase v-else :icon="trail === 'disclosure' ? iconChevronDown : trail === 'arrow' ? iconArrowRight : iconArrowUpRight" :size="16" />
        </slot>
      </span>
      <span v-if="opensNewTab" :class="standalone.srOnly"> {{ t('common.opensInNewTab') }}</span>
    </template>
  </component>
</template>
