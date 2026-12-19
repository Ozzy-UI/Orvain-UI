<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useAttrs, useSlots } from 'vue';
import { clsx } from 'clsx';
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
  /** Card-page "on image" badge: a dark see-through chip with a white label (Guest Favorite on Vacation v1). */
  | 'overlay'
  /** Pale intent fill with a darker label (dense status chips; a stat delta is a ChangeSummary). */
  | 'soft'
  /** A dark see-through pill with a blur, for a label sitting on a photo (price, rating, "Guest favourite").
   *  Always a pill, white label, the same in light and dark. The intent does not colour it. */
  | 'onPhoto'
  /** A quiet outlined pill for an ink / black surface that is dark in both themes (a run status in a dark header).
   *  Always a pill with a 12px label. The intent colours the label; `warning` also gets a soft amber wash. */
  | 'onDark'
  /** No fill, stroke or side padding: an icon and a word that sit in running text or a table cell. */
  | 'plain';

/**
 * Figma "Badges [1.0]" scale (set by variable modes in Figma).
 * `sm` = 24px (Flight Info status), `md` = 26px (the Badge page),
 * `lg` = 32px (the Card page image/footer badges).
 * `xs` = 24px with a 12px label, for dense layouts (code-only step).
 * `2xs` = 20px with a 12px label, for counts in tabs and lists and tight table cells (code-only step).
 */
export type BadgeSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg';

/** Figma "🧩 Type" axis — the leading/trailing composition. */
export type BadgeType =
  | 'label'
  | 'leftIcon'
  | 'rightIcon'
  | 'iconOnly'
  | 'numberOnly'
  | 'empty';

/** How a `count` moves when it changes: `digits` an odometer (each digit slides to its value), `chars` only the changed characters roll in. */
export type BadgeRollCount = 'digits' | 'chars';

export interface BadgeProps {
  /** Figma "🎯 Intent" axis. */
  intent?: BadgeIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BadgeAppearance;
  /** Figma "🧩 Type" axis — drives layout and which slot renders. */
  type?: BadgeType;
  /** Figma "💊 Pill" axis — full-radius pill (the default); `pill: false` gives the square-cornered badge. */
  pill?: boolean;
  /** Figma Badges [1.0] size mode. Default `md` (26px); `2xs` 20px with a 12px label, `xs` 24px with a 12px label, `sm` 24px, `lg` 32px. */
  size?: BadgeSize;
  /**
   * Badge label. Required for label/leftIcon/rightIcon/numberOnly types.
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
  pill: true,
  size: 'md',
  rollCount: false,
  hideZero: false,
});

defineSlots<{
  /** Badge label. Required for label/leftIcon/rightIcon types. */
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

const hasLeadingSlot = computed(() => props.type === 'leftIcon' || props.type === 'iconOnly');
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
    hasLeadingSlot.value && styles.hasLeading,
    hasTrailingSlot.value && styles.hasTrailing,
    isSquare.value && styles.square,
    APPEARANCE_HAS_BORDER[props.appearance] && styles.outlineBorder,
    props.type === 'numberOnly' && styles.numeric,
    closes.value && styles.hidesZero,
    closed.value && styles.zero,
  ),
);
</script>

<template>
  <span
    :class="rootClass"
    :data-intent="intent"
    :data-appearance="appearance"
    :data-type="type"
    :data-pill="pill || undefined"
    :data-size="size"
    :data-zero="closed || undefined"
    :role="labelless && named ? 'img' : undefined"
    :aria-hidden="(labelless && !named) || closed ? 'true' : undefined"
    :aria-disabled="intent === 'disabled' ? 'true' : undefined"
  >
    <span v-if="hasLeadingSlot" :class="styles.leading" aria-hidden="true">
      <slot name="leadingIcon" />
    </span>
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
