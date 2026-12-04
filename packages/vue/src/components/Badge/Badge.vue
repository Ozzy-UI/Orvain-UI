<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useAttrs, useSlots } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, type ChartPaint } from '@orvain/utils';
import RollText from '../RollText/RollText.vue';
import styles from '@orvain/styles/components/Badge/Badge.module.css';

export type BadgeIntent =
  | 'black'
  | 'brand'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'purple'
  | 'disabled';

export type BadgeAppearance =
  | 'fill'
  | 'tint'
  | 'tintOutline'
  | 'lighter'
  | 'lighterOutline'
  | 'outlineColored'
  | 'outlineColoredIcon'
  /** Card-page "on image" badge: Neutrals/Surface/Clear, no stroke (Spicy Choice, Prime Pick). */
  | 'clear'
  /** Card-page "on image" badge: translucent Neutrals/Overlays/White, white label (Guest Favorite on Vacation v1). */
  | 'overlay'
  /** Pale intent fill with a darker label (dense status chips; a stat delta is a ChangeSummary). */
  | 'soft'
  /** A dark see-through pill with a blur, for a label sitting on a photo (price, rating, "Guest favourite").
   *  Always a pill, white label, the same in light and dark. The intent does not colour it. */
  | 'onPhoto'
  /** A quiet outlined pill for an ink / black surface that is dark in both themes (a run status in a dark header).
   *  Always a pill with a 12px label. The intent colours the status dot; `warning` also gets an amber wash and edge. */
  | 'onDark'
  /** No fill, stroke or side padding: a dot (or icon) and a word that sit in running text or a table cell. */
  | 'plain';

/**
 * Figma "Badges [1.0]" scale (set by variable modes in Figma).
 * `sm` = 24px (Flight Info status), `md` = 26px (the Badge page),
 * `lg` = 32px (the Card page image/footer badges).
 * `xs` = 24px with a 12px label, for dense layouts (code-only step).
 * `2xs` = 20px with a 12px label, for counts in tabs and lists and tight table cells (code-only step).
 */
export type BadgeSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

/** Figma "🧩 Type" axis — the leading/trailing/dot composition. */
export type BadgeType =
  | 'label'
  | 'leftIcon'
  | 'rightIcon'
  | 'iconOnly'
  | 'numberOnly'
  | 'withDot'
  | 'withDotV2'
  | 'empty';

/** Dot size for `withDot` / `withDotV2`: `sm` (Figma, 3.5 / 5.5px, default) or `md` (6 / 8px, readable in table rows). */
export type BadgeDotSize = 'sm' | 'md';

/**
 * Colour of the `withDot` / `withDotV2` dot: an intent (its content colour,
 * `neutral` = muted grey) or a chart paint such as `green` or `var(--brand-lime)`.
 * The intents win where the names overlap (`neutral`, `purple`).
 */
export type BadgeDotColor = BadgeIntent | ChartPaint;

/** How a `count` moves when it changes: `digits` an odometer (each digit slides to its value), `chars` only the changed characters roll in. */
export type BadgeRollCount = 'digits' | 'chars';

export interface BadgeProps {
  /** Figma "🎯 Intent" axis. */
  intent?: BadgeIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BadgeAppearance;
  /** Figma "🧩 Type" axis — drives layout and which slot renders. */
  type?: BadgeType;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma Badges [1.0] size mode. Default `md` (26px); `2xs` 20px with a 12px label, `xs` 24px with a 12px label, `sm` 24px, `lg` 32px. */
  size?: BadgeSize;
  /**
   * A 6px status dot in front of the label, in the intent's status colour (override with `dotColor`).
   * Works with the label types (`label`, `rightIcon`); the `withDot` types and the square types draw their own slot.
   */
  statusDot?: boolean;
  /** `withDot` / `withDotV2`: dot size (default `sm`, as in Figma; `md` = 6px). */
  dotSize?: BadgeDotSize;
  /** `withDot` / `withDotV2`: dot colour, independent of the label's intent (default: the intent's dot). */
  dotColor?: BadgeDotColor | undefined;
  /** `withDot` / `withDotV2`: an animated ring on the dot for live states ("Live"). Static under reduced motion. */
  pulse?: boolean;
  /**
   * Badge label. Required for label/leftIcon/rightIcon/withDot(V2)/numberOnly types.
   * The default slot takes precedence when both are set.
   */
  label?: string;
  /** A count as the label (a `label` or the default slot win). Pair it with `rollCount` and `hideZero`. */
  count?: number | undefined;
  /**
   * The `count` rolls to its new figure when it changes (RollText): `true` or `digits` an odometer,
   * `chars` only the changed characters. Screen readers get the plain number once. Still under reduced motion.
   */
  rollCount?: boolean | BadgeRollCount | undefined;
  /**
   * With `count`: at zero the badge closes in place (its width and opacity ease to nothing) and is hidden
   * from assistive tech; it opens again when the count is not zero. No motion under reduced motion.
   */
  hideZero?: boolean | undefined;
}

const props = withDefaults(defineProps<BadgeProps>(), {
  intent: 'brand',
  appearance: 'tint',
  type: 'label',
  pill: false,
  size: 'md',
  statusDot: false,
  dotSize: 'sm',
  pulse: false,
  rollCount: false,
  hideZero: false,
});

defineSlots<{
  /** Badge label. Required for label/leftIcon/rightIcon/withDot* types. */
  default?(): unknown;
  /** Overrides `label`; the default slot still wins (React `children ?? label`). */
  label?(): unknown;
  /** Leading glyph (used for `type="leftIcon"` and `type="iconOnly"`). */
  leadingIcon?(): unknown;
  /** Trailing glyph (used for `type="rightIcon"`). */
  trailingIcon?(): unknown;
}>();

const slots = useSlots();
const attrs = useAttrs();

const INTENT_CLASS: Record<BadgeIntent, string> = {
  black:    styles.intentBlack!,
  brand:    styles.intentBrand!,
  neutral:  styles.intentNeutral!,
  success:  styles.intentSuccess!,
  warning:  styles.intentWarning!,
  error:    styles.intentError!,
  purple:   styles.intentPurple!,
  disabled: styles.intentDisabled!,
};

const APPEARANCE_CLASS: Record<BadgeAppearance, string> = {
  fill:               styles.appFill!,
  tint:               styles.appTint!,
  tintOutline:        styles.appTintOutline!,
  lighter:            styles.appLighter!,
  lighterOutline:     styles.appLighterOutline!,
  outlineColored:     styles.appOutlineColored!,
  outlineColoredIcon: styles.appOutlineColoredIcon!,
  clear:              styles.appClear!,
  overlay:            styles.appOverlay!,
  soft:               styles.appSoft!,
  onPhoto:            styles.appOnPhoto!,
  onDark:             styles.appOnDark!,
  plain:              styles.appPlain!,
};

// Inside 1px border (Outline + Coloured *). Tint + Outline / Lighter + Outline
// draw their stroke OUTSIDE the box in Figma — a CSS ring, not this border.
const APPEARANCE_HAS_BORDER: Record<BadgeAppearance, boolean> = {
  fill:               false,
  tint:               false,
  tintOutline:        false,
  lighter:            false,
  lighterOutline:     false,
  outlineColored:     true,
  outlineColoredIcon: true,
  clear:              false,
  overlay:            false,
  soft:               false,
  onPhoto:            false,
  onDark:             false,
  plain:              false,
};

const DOT_INTENT: Record<BadgeIntent, string> = {
  black:    'var(--orvain-color-content-primary)',
  brand:    'var(--orvain-color-brand-content-default)',
  neutral:  'var(--orvain-color-content-muted)',
  success:  'var(--orvain-color-success-content-default)',
  warning:  'var(--orvain-color-warning-content-default)',
  error:    'var(--orvain-color-error-content-default)',
  purple:   'var(--orvain-color-purple-content-default)',
  disabled: 'var(--orvain-color-content-disabled)',
};

// The dot colour rides on --bdg-dot, which every dot reads before its intent default.
const dotStyle = computed(() => {
  const c = props.dotColor;
  if (!c) return undefined;
  return { '--bdg-dot': c in DOT_INTENT ? DOT_INTENT[c as BadgeIntent] : chartColorVar(c as ChartPaint, 'dot') };
});

const hasLeadingSlot = computed(
  () =>
    props.type === 'leftIcon' ||
    props.type === 'iconOnly' ||
    props.type === 'withDot' ||
    props.type === 'withDotV2',
);
const hasTrailingSlot = computed(() => props.type === 'rightIcon');
const isSquare = computed(
  () => props.type === 'iconOnly' || props.type === 'numberOnly' || props.type === 'empty',
);
// A count is the label when nothing else is; it can roll and close at zero.
const counting = computed(() => props.count != null && !slots.default && !slots.label && props.label === undefined);
const rollLook = computed<BadgeRollCount | null>(() =>
  !counting.value || !props.rollCount ? null : props.rollCount === 'chars' ? 'chars' : 'digits',
);
const closes = computed(() => counting.value && props.hideZero);
const closed = computed(() => closes.value && props.count === 0);
const showLabel = computed(
  () =>
    props.type !== 'iconOnly' &&
    props.type !== 'empty' &&
    (!!slots.default || !!slots.label || props.label !== undefined || counting.value),
);

// The disabled intent keeps its dimmed colours (an inactive-state contrast
// exception), so the root is aria-disabled and announced as disabled.
// Label-less badges (iconOnly / empty): named ones are exposed as an image so the
// aria-label is spoken; unnamed ones are decorative and hidden. Consumer attrs
// (e.g. an explicit `role`) fall through after these and still win.
const hasStatusDot = computed(() => props.statusDot && !hasLeadingSlot.value && !isSquare.value);

const labelless = computed(() => props.type === 'iconOnly' || props.type === 'empty');
const named = computed(() => attrs['aria-label'] != null || attrs['aria-labelledby'] != null);

const rootClass = computed(() =>
  clsx(
    styles.root,
    INTENT_CLASS[props.intent],
    APPEARANCE_CLASS[props.appearance],
    props.pill && styles.pill,
    props.size === 'lg' && styles.sizeLg,
    props.size === 'sm' && styles.sizeSm,
    props.size === 'xs' && styles.sizeXs,
    props.size === '2xs' && styles.size2xs,
    hasStatusDot.value && styles.hasStatusDot,
    hasLeadingSlot.value && styles.hasLeading,
    hasTrailingSlot.value && styles.hasTrailing,
    isSquare.value && styles.square,
    APPEARANCE_HAS_BORDER[props.appearance] && styles.outlineBorder,
    props.type === 'numberOnly' && styles.numeric,
    props.dotSize === 'md' && styles.dotMd,
    props.pulse && styles.pulse,
    closes.value && styles.hidesZero,
    closed.value && styles.zero,
  ),
);
</script>

<template>
  <span
    :class="rootClass"
    :style="dotStyle"
    :data-intent="intent"
    :data-appearance="appearance"
    :data-type="type"
    :data-pill="pill || undefined"
    :data-size="size"
    :data-status-dot="hasStatusDot || undefined"
    :data-dot-size="dotSize === 'md' ? dotSize : undefined"
    :data-pulse="pulse || undefined"
    :data-zero="closed || undefined"
    :role="labelless && named ? 'img' : undefined"
    :aria-hidden="(labelless && !named) || closed ? 'true' : undefined"
    :aria-disabled="intent === 'disabled' ? 'true' : undefined"
  >
    <span v-if="hasLeadingSlot" :class="styles.leading" aria-hidden="true">
      <span v-if="type === 'withDot'" :class="styles.dot" />
      <span v-else-if="type === 'withDotV2'" :class="clsx(styles.dot, styles.dotV2)" />
      <slot v-else name="leadingIcon" />
    </span>
    <span v-if="hasStatusDot" :class="styles.statusDot" aria-hidden="true" />
    <span v-if="showLabel" :class="styles.label" @pointerenter="titleWhenCut">
      <template v-if="counting">
        <span v-if="closes" :class="styles.figure">
          <RollText v-if="rollLook" :look="rollLook" :value="count as number" :class="styles.roll" />
          <template v-else>{{ count }}</template>
        </span>
        <RollText v-else-if="rollLook" :look="rollLook" :value="count as number" :class="styles.roll" />
        <template v-else>{{ count }}</template>
      </template>
      <slot v-else><slot name="label">{{ label }}</slot></slot>
    </span>
    <span v-if="hasTrailingSlot" :class="styles.trailing" aria-hidden="true">
      <slot name="trailingIcon" />
    </span>
  </span>
</template>
