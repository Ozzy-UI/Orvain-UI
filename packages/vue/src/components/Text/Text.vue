<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch, type Component } from 'vue';
import { clsx } from 'clsx';
import TooltipTrigger from '../Tooltip/TooltipTrigger.vue';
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
/** Letter spacing: the type ramp's `tight` step, none (0), or inherit. The numeric px values are deprecated and have no effect (-1.2, -1 and -0.8 map to `tight`). */
export type TextTracking = 'tight' | 0 | 'inherit' | -1.2 | -1 | -0.8 | -0.7 | -0.6 | -0.5 | -0.4 | -0.35 | -0.3 | -0.25 | -0.2 | -0.15 | -0.1 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8;
export type TextVariant = 'body' | 'lead' | 'caption';
/** Fixed UI sizes in px (the same at every width), or `inherit`. */
export type TextSize = 12 | 14 | 14.5 | 16 | 18 | 'inherit';
export type TextFamily = 'primary' | 'mono' | 'inherit';

export interface TextProps {
  as?: string | Component;
  /** Convenience preset — sets sensible size + weight. */
  variant?: TextVariant;
  /** A fixed UI size (px). Wins over the variant's size. */
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  align?: TextAlign;
  leading?: TextLeading;
  /** Letter spacing: `tight` (the type ramp step), 0 or inherit. */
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
  /** With `truncate` or `lines`: while the text is actually cut, show it in full in a Tooltip on hover
   *  and keyboard focus (the text becomes focusable only then). No tooltip when it fits. Default off. */
  fullTextOnHover?: boolean;
  /** `text-wrap: pretty` for long paragraphs. */
  pretty?: boolean;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TextProps>(), {
  as: 'p',
  variant: 'body',
  numeric: false,
  truncate: false,
  fullTextOnHover: false,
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
};

/** Class key for tracking: only `tight`, 0 and inherit exist; the old px steps map to `tight` or nothing. */
function trackingKey(t: TextTracking | undefined): string | undefined {
  if (t === undefined) return undefined;
  if (t === 'tight' || t === -1.2 || t === -1 || t === -0.8) return 'tracking-tight';
  if (t === 0 || t === 'inherit') return `tracking-${t}`;
  return undefined;
}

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
    trackingKey(props.tracking) && s[trackingKey(props.tracking)!],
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

// Full text in a tooltip while the text is cut (`fullTextOnHover` with `truncate` or `lines`).
const attrs = useAttrs();
const watchCut = computed(() => props.fullTextOnHover && (props.truncate || props.lines !== undefined));
const cut = ref(false);
const elRef = ref<HTMLElement | Component | null>(null);
const tabindex = computed(() => (watchCut.value && cut.value && attrs.tabindex === undefined ? 0 : undefined));
let observer: ResizeObserver | undefined;

function node(): HTMLElement | null {
  const v = elRef.value as { $el?: HTMLElement } | HTMLElement | null;
  return v && '$el' in v ? (v.$el ?? null) : (v as HTMLElement | null);
}
function measure() {
  const el = node();
  cut.value = !!el && watchCut.value && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
}
function observe() {
  observer?.disconnect();
  observer = undefined;
  const el = node();
  if (!watchCut.value || !el) {
    cut.value = false;
    return;
  }
  measure();
  if (typeof ResizeObserver === 'undefined') return;
  observer = new ResizeObserver(measure);
  observer.observe(el);
}
onMounted(observe);
watch(watchCut, observe, { flush: 'post' });
watch(() => [props.lines, props.truncate], measure, { flush: 'post' });
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <TooltipTrigger v-if="watchCut" only-when-cut :disabled="!cut" :wrapper-class="s.fullText">
    <component :is="props.as" ref="elRef" v-bind="attrs" :class="classes" :tabindex="tabindex">
      <slot />
    </component>
    <template v-if="cut" #content><slot /></template>
  </TooltipTrigger>
  <component :is="props.as" v-else ref="elRef" v-bind="attrs" :class="classes">
    <slot />
  </component>
</template>
