<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue';
import { clsx } from 'clsx';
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
  /** Pale intent fill with a darker label (dense status chips, stat deltas). */
  | 'soft';

/**
 * Figma "Badges [1.0]" scale (set by variable modes in Figma).
 * `sm` = 24px (Flight Info status), `md` = 26px (the Badge page),
 * `lg` = 32px (the Card page image/footer badges).
 * `xs` = 24px with a 12px label, for dense layouts (code-only step).
 */
export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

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

export interface BadgeProps {
  /** Figma "🎯 Intent" axis. */
  intent?: BadgeIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BadgeAppearance;
  /** Figma "🧩 Type" axis — drives layout and which slot renders. */
  type?: BadgeType;
  /** Figma "💊 Pill" axis — full-radius pill when true. */
  pill?: boolean;
  /** Figma Badges [1.0] size mode. Default `md` (26px); `xs` 24px with a 12px label, `sm` 24px, `lg` 32px. */
  size?: BadgeSize;
  /**
   * Badge label. Required for label/leftIcon/rightIcon/withDot(V2)/numberOnly types.
   * The default slot takes precedence when both are set.
   */
  label?: string;
}

const props = withDefaults(defineProps<BadgeProps>(), {
  intent: 'brand',
  appearance: 'fill',
  type: 'label',
  pill: false,
  size: 'md',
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
};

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
const showLabel = computed(
  () =>
    props.type !== 'iconOnly' &&
    props.type !== 'empty' &&
    (!!slots.default || !!slots.label || props.label !== undefined),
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
    hasLeadingSlot.value && styles.hasLeading,
    hasTrailingSlot.value && styles.hasTrailing,
    isSquare.value && styles.square,
    APPEARANCE_HAS_BORDER[props.appearance] && styles.outlineBorder,
    props.type === 'numberOnly' && styles.numeric,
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
    :role="labelless && named ? 'img' : undefined"
    :aria-hidden="labelless && !named ? 'true' : undefined"
    :aria-disabled="intent === 'disabled' ? 'true' : undefined"
  >
    <span v-if="hasLeadingSlot" :class="styles.leading" aria-hidden="true">
      <span v-if="type === 'withDot'" :class="styles.dot" />
      <span v-else-if="type === 'withDotV2'" :class="clsx(styles.dot, styles.dotV2)" />
      <slot v-else name="leadingIcon" />
    </span>
    <span v-if="showLabel" :class="styles.label">
      <slot><slot name="label">{{ label }}</slot></slot>
    </span>
    <span v-if="hasTrailingSlot" :class="styles.trailing" aria-hidden="true">
      <slot name="trailingIcon" />
    </span>
  </span>
</template>
