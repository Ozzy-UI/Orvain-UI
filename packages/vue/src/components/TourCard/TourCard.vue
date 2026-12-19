<script setup lang="ts">
import { computed, ref, type CSSProperties } from 'vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

/** Where the tour put the card, in px inside the tour's container. */
export interface TourCardPlace {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * TourCard — the step card of a tour (Onboarding Tour). A non-modal dialog placed
 * inside the tour's container, never over the window: a hairline ring and the one
 * soft lift, a tail that points at the target, and (`dock`) a bottom sheet with a
 * grabber on a phone. Draw its content with the TourCard parts. Pair it with
 * Spotlight for the dimmed cut-out. Attributes (aria-*, listeners) land on the card.
 */
export interface TourCardProps {
  /** The tour is showing (the card hides with the Spotlight's fade). Defaults to true. */
  open?: boolean | undefined;
  /** The card is on its way out between steps (it fades out). */
  leaving?: boolean | undefined;
  /** The card glides to the next target instead of fading (left, top and size animate). */
  glide?: boolean | undefined;
  /** Position and size from the tour. Without it the card keeps `width` and its own place. */
  place?: TourCardPlace | null | undefined;
  /** Width without a `place`, in px. */
  width?: number | undefined;
  /** CSS transform-origin: the point the card grows from (its tail). */
  origin?: string | undefined;
  /** Side of the target the card is on: top, bottom, left, right, or dock (docked to the bottom on a phone). */
  side?: string | undefined;
  /** Where the tail sits, in px inside the card. `null` keeps an unplaced tail; `false` draws none. */
  tail?: { x: number; y: number } | null | false | undefined;
  /** Defaults to dialog. */
  role?: string | undefined;
  /** Defaults to -1 (focusable by script, not by Tab). */
  tabIndex?: number | undefined;
}

const props = withDefaults(defineProps<TourCardProps>(), {
  open: true,
  leaving: false,
  glide: false,
  place: undefined,
  width: undefined,
  origin: undefined,
  side: undefined,
  tail: null,
  role: 'dialog',
  tabIndex: -1,
});
defineSlots<{ default?(): unknown }>();
const el = ref<HTMLDivElement | null>(null);
const inner = ref<HTMLDivElement | null>(null);
/** `el` is the card; `inner` the panel that clips the content to the card's corners. */
defineExpose({ el, inner });
const px = (n: number) => `${n}px`;
const placed = computed<CSSProperties | undefined>(() => {
  const p = props.place;
  if (p) return { left: px(p.x), top: px(p.y), width: px(p.width), height: px(p.height), transformOrigin: props.origin };
  return props.width !== undefined ? { width: px(props.width) } : undefined;
});
const tailStyle = computed(() => (props.tail ? { left: px(props.tail.x), top: px(props.tail.y) } : undefined));
</script>

<template>
  <div
    ref="el"
    :role="role"
    :tabindex="tabIndex"
    :class="styles.root"
    :data-side="side"
    :data-closed="open ? undefined : ''"
    :data-leaving="leaving || undefined"
    :data-glide="glide || undefined"
    :style="placed"
  >
    <span v-if="tail !== false" :class="styles.tail" :style="tailStyle" />
    <div ref="inner" :class="styles.inner" data-ods-tour-card-inner><slot /></div>
  </div>
</template>
