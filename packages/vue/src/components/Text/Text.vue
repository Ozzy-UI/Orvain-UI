<script setup lang="ts">
import { computed, type Component } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Text/Text.module.css';

export type TextWeight = 'light' | 'regular' | 'medium' | 'semiBold' | 'bold' | 'inherit';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'subtle'
  | 'faint'
  | 'inverted'
  | 'onFill'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'inherit'
  /** Content on a fill, a tint or a dark surface. */
  | 'mutedOnFill' | 'onDark' | 'brandOnSolid' | 'brandOnTint' | 'successOnTint' | 'warningOnTint' | 'errorOnTint' | 'disabled';
export type TextAlign = 'left' | 'center' | 'right';
/** Ratio line heights, `none` (1), `auto` (the browser's own `normal`), `inherit`, or a fixed line box in px. */
export type TextLeading =
  | 'tight'
  | 'snug'
  | 'normal'
  | 'relaxed'
  | 'none'
  | 'inherit'
  | 'auto'
  | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 24
  /** Unitless ratios, as blocks set them by hand. */
  | 1 | 1.05 | 1.1 | 1.2 | 1.3 | 1.35 | 1.4 | 1.45 | 1.5 | 1.55 | 1.6;
/** Letter spacing in px. */
export type TextTracking = -1.2 | -1 | -0.8 | -0.7 | -0.6 | -0.5 | -0.4 | -0.35 | -0.3 | -0.25 | -0.2 | -0.15 | -0.1 | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 | 'inherit';
export type TextVariant = 'body' | 'lead' | 'caption' | 'overline' | 'overlineUi';
/** Fixed UI sizes in px (the same at every width), or `inherit`. */
export type TextSize = 12 | 14 | 14.5 | 16 | 18 | 'inherit';
export type TextFamily = 'primary' | 'mono' | 'inherit';

export interface TextProps {
  as?: string | Component;
  /** Convenience preset — sets sensible size + weight + transform. */
  variant?: TextVariant;
  /** A fixed UI size (px). Wins over the variant's size. */
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  align?: TextAlign;
  leading?: TextLeading;
  /** Letter spacing in px (the sizes blocks set by hand). */
  tracking?: TextTracking;
  family?: TextFamily;
  /** Turn off ligatures and contextual alternates (`calt`, `liga`). */
  ligatures?: boolean;
  /** Tabular figures, for numbers that line up or change in place. */
  numeric?: boolean;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** Show at most this many lines, the last one cut with an ellipsis. */
  lines?: 2 | 3 | 4;
  /** `text-wrap: pretty` for long paragraphs. */
  pretty?: boolean;
}

const props = withDefaults(defineProps<TextProps>(), {
  as: 'p',
  variant: 'body',
  numeric: false,
  truncate: false,
  pretty: false,
});

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();

const VARIANT_DEFAULTS: Record<
  TextVariant,
  { weight: TextWeight; leading: TextLeading; tone: TextTone }
> = {
  body: { weight: 'regular', leading: 'normal', tone: 'primary' },
  // Lead is Body-l, whose own line height is 150%: `normal`.
  lead: { weight: 'regular', leading: 'normal', tone: 'secondary' },
  caption: { weight: 'regular', leading: 'snug', tone: 'muted' },
  overline: { weight: 'semiBold', leading: 'tight', tone: 'muted' },
  overlineUi: { weight: 'bold', leading: 14, tone: 'muted' },
};

/** Class key for a line height: ratio numbers are `leading-r1_45`, px and words keep their name. */
function leadingKey(leading: TextLeading): string {
  return typeof leading === 'number' && leading < 3 ? `leading-r${String(leading).replace('.', '_')}` : `leading-${leading}`;
}

const s = styles as Record<string, string | undefined>;
const classes = computed(() => {
  const d = VARIANT_DEFAULTS[props.variant];
  return clsx(
    s.root,
    s[`variant-${props.variant}`],
    props.size && s[`size-${String(props.size).replace('.', '-')}`],
    s[`weight-${props.weight ?? d.weight}`],
    s[`tone-${props.tone ?? d.tone}`],
    s[leadingKey(props.leading ?? d.leading)],
    props.tracking !== undefined && s[`tracking-${String(props.tracking).replace('-', 'n').replace('.', '_')}`],
    props.family && s[`family-${props.family}`],
    props.ligatures === false && s['ligatures-off'],
    props.numeric && s.numeric,
    props.truncate && s.truncate,
    props.lines && s.clamp,
    props.lines && s[`lines-${props.lines}`],
    props.align && s[`align-${props.align}`],
    props.pretty && s.pretty,
  );
});
</script>

<template>
  <component :is="props.as" :class="classes">
    <slot />
  </component>
</template>
