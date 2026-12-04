<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { useScrollEdges } from '../../internal/useScrollEdges';
import styles from '@orvain/styles/components/ScrollFade/ScrollFade.module.css';

/** Which way the content scrolls: the fades sit on the top and bottom (`vertical`)
 *  or on the inline start and end (`horizontal`). */
export type ScrollFadeOrientation = 'vertical' | 'horizontal';

/** When an edge fades.
 *  - `auto`   — only while there is more content past that edge (scroll position aware). Default.
 *  - `always` — always, for clipped content that moves without scrolling (marquee, drum wheel)
 *    or a list that keeps both fades at rest. */
export type ScrollFadeMode = 'auto' | 'always';

/** Which edges may fade; `none` turns the fade off without changing the markup. */
export type ScrollFadeEdges = 'both' | 'start' | 'end' | 'none';

/** Element a ScrollFade renders: a block container or a list, so the markup can stay as it was. */
export type ScrollFadeElement = 'div' | 'section' | 'article' | 'aside' | 'nav' | 'main' | 'ul' | 'ol' | 'dl' | 'pre' | 'span';

/** A fade length: a number is px, a string any CSS length (`'16%'`, `'2rem'`). */
export type ScrollFadeSize = number | string;

export interface ScrollFadeProps {
  /** Rendered element. Default `div`; use `ul`, `ol`, `section`… to keep the markup. */
  as?: ScrollFadeElement;
  /** Scroll direction. Default `vertical`. */
  orientation?: ScrollFadeOrientation;
  /** `auto` (default) fades an edge only while there is more content past it; `always` fades it always. */
  mode?: ScrollFadeMode;
  /** Which edges may fade. Default `both`. */
  edges?: ScrollFadeEdges;
  /** Fade length of both edges. Default 32 (px). */
  size?: ScrollFadeSize;
  /** Fade length of the start edge (top / inline start), over `size`. */
  startSize?: ScrollFadeSize;
  /** Fade length of the end edge (bottom / inline end), over `size`. */
  endSize?: ScrollFadeSize;
}

const props = withDefaults(defineProps<ScrollFadeProps>(), {
  as: 'div',
  orientation: 'vertical',
  mode: 'auto',
  edges: 'both',
  size: 32,
  startSize: undefined,
  endSize: undefined,
});

defineSlots<{
  /** The scrolling content; mirrors React `children`. */
  default?(): unknown;
}>();

const el = ref<HTMLElement | null>(null);
const live = useScrollEdges(el, () => props.orientation, () => props.mode === 'auto' && props.edges !== 'none');
const start = computed(() => (props.edges === 'both' || props.edges === 'start') && (props.mode === 'always' || live.value.start));
const end = computed(() => (props.edges === 'both' || props.edges === 'end') && (props.mode === 'always' || live.value.end));

const length = (v: ScrollFadeSize) => (typeof v === 'number' ? `${v}px` : v);
const vars = computed(() => ({
  '--scroll-fade-start': length(props.startSize ?? props.size),
  '--scroll-fade-end': length(props.endSize ?? props.size),
}));

defineExpose({ el });
</script>

<template>
  <component
    :is="as"
    ref="el"
    :class="clsx(styles.root, orientation === 'horizontal' && styles.horizontal)"
    :style="vars"
    :data-fade-start="start || undefined"
    :data-fade-end="end || undefined"
  >
    <slot />
  </component>
</template>
