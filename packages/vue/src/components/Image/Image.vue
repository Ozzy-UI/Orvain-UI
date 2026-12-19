<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Image/Image.module.css';
import { imageRadius, type ImageFit, type ImageRadius } from './radius';

export type { ImageFit, ImageRadius, ImageRadiusToken } from './radius';

export interface ImageProps {
  /** Image source. */
  src?: string;
  /** `width / height`, e.g. `16/9`, `1`, `'4 / 3'`. */
  aspectRatio?: number | string;
  /** `object-fit`. Written inline only when set; unset, the image covers (a parent's CSS can override it). */
  fit?: ImageFit;
  /** Corner radius: a token (`'tag'` is 6, `'md'` 8, `'lg'` 12, `'xl'` 16...) or px (`14`). Written inline only when set. */
  radius?: ImageRadius;
  /** Fill the nearest positioned parent (absolute, inset 0, 100% × 100%), for photos inside a frame. */
  fill?: boolean;
  /** Focal point (`object-position`), e.g. `'50% 30%'` or `'top'`. */
  position?: string;
  /** Colour shown while the image loads: `true` for the skeleton fill, or any CSS colour. */
  placeholder?: boolean | string;
  /** Source to show instead if `src` fails to load (tried once). */
  fallbackSrc?: string;
  /** Soft fade-in once the image has loaded (or failed), not on mount — a lazy image fades in when it arrives. */
  fadeIn?: boolean;
  /** Alternative text. Defaults to `''` (decorative). */
  alt?: string;
  /** Defaults to `'lazy'`. Pass `'eager'` for a photo on screen at first paint. */
  loading?: 'eager' | 'lazy';
  /** Defaults to `'async'`. */
  decoding?: 'sync' | 'async' | 'auto';
}

const props = withDefaults(defineProps<ImageProps>(), {
  fill: false,
  placeholder: false,
  fadeIn: false,
  alt: '',
  loading: 'lazy',
  decoding: 'async',
});

// Loaded = load or error fired (an error must not leave the image invisible).
const imgEl = ref<HTMLImageElement | null>(null);
const loaded = ref(false);
const failed = ref(false);
// A cached image can finish before the listener runs; a new src starts over.
const syncLoaded = () => { loaded.value = !!imgEl.value?.complete; };
onMounted(syncLoaded);
watch(() => props.src, () => { failed.value = false; loaded.value = false; requestAnimationFrame(syncLoaded); }, { flush: 'post' });

const useFallback = computed(() => failed.value && props.fallbackSrc != null);

const inlineStyle = computed(() => {
  const s: Record<string, string> = {};
  if (props.aspectRatio != null) s.aspectRatio = String(props.aspectRatio);
  if (props.fit != null) s.objectFit = props.fit;
  if (props.radius != null) s.borderRadius = imageRadius(props.radius);
  if (props.position != null) s.objectPosition = props.position;
  if (typeof props.placeholder === 'string') s.backgroundColor = props.placeholder;
  return Object.keys(s).length ? s : undefined;
});

// `load` / `error` listeners from the parent fall through to the <img> as well.
const onLoad = () => { loaded.value = true; };
const onError = () => {
  if (props.fallbackSrc != null && !failed.value) failed.value = true;
  else loaded.value = true;
};
</script>

<template>
  <img
    ref="imgEl"
    :src="useFallback ? props.fallbackSrc : props.src"
    :alt="props.alt"
    :loading="props.loading"
    :decoding="props.decoding"
    :class="clsx(styles.root, props.fill && styles.fill, props.placeholder === true && styles.placeholder, props.fadeIn && styles.fadeIn, props.fadeIn && loaded && styles.fadeInLoaded)"
    :style="inlineStyle"
    :data-loaded="props.fadeIn && loaded ? '' : undefined"
    :data-fallback="useFallback ? '' : undefined"
    @load="onLoad"
    @error="onError"
  />
</template>
