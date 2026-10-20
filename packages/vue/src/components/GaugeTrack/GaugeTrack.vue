<script setup lang="ts">
/**
 * GaugeTrack — Figma "Rating Bar Items [3.0]" (5307:15333).
 * A decorative gauge atom: Type (vehicle=semicircular tick gauge with
 * car glyph, wave=arc of vertical bars) × State (empty/half/completed).
 * Artwork is the raw Figma SVG export — see artwork.ts.
 */
import { computed, useAttrs } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/GaugeTrack/GaugeTrack.module.css';
import { RATING_BAR_ITEM_ARTWORK, type GaugeTrackType, type GaugeTrackState } from './artwork';

export type { GaugeTrackType, GaugeTrackState };

export interface GaugeTrackProps {
  type?: GaugeTrackType;
  state?: GaugeTrackState;
}

const props = withDefaults(defineProps<GaugeTrackProps>(), {
  type: 'vehicle',
  state: 'empty',
});

defineOptions({ inheritAttrs: false });
const attrs = useAttrs();

const artwork = computed(() => RATING_BAR_ITEM_ARTWORK[props.type][props.state]);
const rootClass = computed(() =>
  clsx(
    styles.root,
    styles.svg,
    props.type === 'vehicle' ? styles.typeVehicle : styles.typeWave,
    attrs.class as string | undefined,
  ),
);
const ariaHidden = computed(() => (attrs['aria-label'] ? undefined : true));
</script>

<template>
  <svg
    role="img"
    :aria-hidden="ariaHidden"
    :viewBox="artwork.viewBox"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    :class="rootClass"
    v-bind="{ ...attrs, class: undefined }"
    v-html="artwork.body"
  />
</template>
