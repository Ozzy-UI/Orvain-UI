<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { mapKeepInside } from '@orvain/utils';
import { iconCheck, iconHome, iconStore, type IconDefinition, iconMapBike } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import Avatar from '../Avatar/Avatar.vue';
import { useGeoMap } from '../GeoMap/context';
import styles from '@orvain/styles/components/MapMarker/MapMarker.module.css';

/** `dot` a place sized by value · `puck` a courier · `avatar` the person you follow ·
 *  `place` a tile that takes a check · `pin` the destination · `hub` a warehouse. */
export type MapMarkerAppearance = 'dot' | 'puck' | 'avatar' | 'place' | 'pin' | 'hub';
/** `avatar`: the ring's colour (`wait` running late, `done` arrived). `place`: `ink` for the dark tile. */
export type MapMarkerTone = 'default' | 'wait' | 'done' | 'ink';

export interface MapMarkerProps {
  /** Where it sits: lon/lat on a world map, plan units on an area or plan. */
  at: [number, number];
  /** Default `dot`. */
  appearance?: MapMarkerAppearance | undefined;
  /** Its name: the button's accessible name, and the label it shows. */
  label: string;
  /** `dot`: the figure under the name ("$212k"); the `value` slot takes rich content. */
  value?: string | number | undefined;
  /** `dot`: the halo's radius in px (size it by value). Default 5. */
  radius?: number | undefined;
  /** `dot`, `hub`, `puck`: shows the label. */
  labelled?: boolean | undefined;
  /** `dot`: labels step back (something else is selected); hover still shows it. */
  quiet?: boolean | undefined;
  selected?: boolean | undefined;
  /** Lit from outside (its row is hovered). */
  hovered?: boolean | undefined;
  /** `dot`: a figure that fades in beside it and out again ("+$84"). A new value shows again. */
  flash?: string | null | undefined;
  /** Changes with every new flash, so the same text shows again. */
  flashKey?: string | number | undefined;
  /** `puck`: on a delivery (ink). */
  busy?: boolean | undefined;
  /** `puck`: the larger ink puck of another tracked order. */
  strong?: boolean | undefined;
  /** `place`, `pin`: reached (the icon turns into a check). */
  reached?: boolean | undefined;
  tone?: MapMarkerTone | undefined;
  /** `avatar`: the trip so far, 0 to 1, as a ring. */
  progress?: number | undefined;
  /** `avatar`: a photo, else `initials`. */
  src?: string | undefined;
  initials?: string | undefined;
  /** `avatar`: the chip above (the minutes, "4 min"); the `chip` slot takes rich content. */
  chip?: string | undefined;
  /** `place`: its icon. `puck`: its glyph. Default a store and a bike. */
  icon?: IconDefinition | undefined;
  /** `pin`: the tag's second part (the address). */
  detail?: string | undefined;
  /** `pin`: puts the tag under the pin (near the right edge). */
  flip?: boolean | undefined;
  /** Hidden without leaving its place (it would cover something). */
  hidden?: boolean | undefined;
}

const FLASH_MS = 1500;

/**
 * MapMarker — a point on a GeoMap. It sits on its place and keeps its screen
 * size while the map moves; on the far side of the globe it fades out.
 * `dot` is a crisp core in a quiet halo sized by value with a label on a
 * hairline stem; the delivery looks are `puck`, `avatar`, `place` and `pin`.
 */
const props = withDefaults(defineProps<MapMarkerProps>(), {
  appearance: 'dot',
  radius: 5,
  tone: 'default',
  labelled: undefined,
  quiet: undefined,
  selected: undefined,
  hovered: undefined,
  busy: undefined,
  strong: undefined,
  reached: undefined,
  flip: undefined,
  hidden: undefined,
});
const emit = defineEmits<{
  /** A listener makes it a button (select it, open its callout). */
  click: [];
  hoverChange: [hovered: boolean];
}>();
defineSlots<{ value?(): unknown; chip?(): unknown; detail?(): unknown }>();
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];

const map = useGeoMap();
const ctx = computed(() => map?.value ?? null);
const p = computed(() => map?.value?.camera.project(props.at) ?? null);
const off = computed(() => {
  const m = map?.value;
  const q = p.value;
  return !q || q[0] < -40 || q[1] < -40 || q[0] > (m?.width ?? 0) + 40 || q[1] > (m?.height ?? 0) + 40;
});
const rootEl = ref<HTMLElement | null>(null);
// a label near the frame's edge slides inward, clear of the controls
const keepInside = () => {
  const root = ctx.value?.root;
  if (root && rootEl.value) mapKeepInside(rootEl.value.querySelectorAll<HTMLElement>('[data-map-edge]'), root, 8, ctx.value?.camera.inset);
};
onMounted(keepInside);
onUpdated(keepInside);
const flashOn = ref(false);
let flashTimer: ReturnType<typeof setTimeout> | undefined;
const flashId = computed(() => (props.flash ? `${props.flash}\u0000${props.flashKey ?? ''}` : null));
watch(flashId, (id, prev) => {
  if (!id || id === prev) return;
  flashOn.value = true;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => (flashOn.value = false), FLASH_MS);
});
onBeforeUnmount(() => clearTimeout(flashTimer));

const hover = computed(() =>
  listens('onHoverChange')
    ? {
        onPointerenter: () => emit('hoverChange', true),
        onPointerleave: () => emit('hoverChange', false),
        onFocus: () => emit('hoverChange', true),
        onBlur: () => emit('hoverChange', false),
      }
    : {},
);
const click = (e: MouseEvent) => {
  e.stopPropagation();
  emit('click');
};
const clickable = computed(() => listens('onClick'));
const C = 2 * Math.PI * 18.5;
const ring = computed(() => `${(C * Math.max(0, Math.min(1, props.progress ?? 0))).toFixed(2)} ${C.toFixed(2)}`);
const style = computed(() => ({ transform: p.value ? `translate3d(${p.value[0].toFixed(1)}px, ${p.value[1].toFixed(1)}px, 0)` : undefined, '--map-r': props.radius.toFixed(2) }));
</script>

<template>
  <div
    v-if="ctx"
    ref="rootEl"
    :class="clsx(styles.root)"
    :style="style"
    :data-appearance="appearance"
    :data-hidden="hidden || off ? '' : undefined"
    :data-selected="selected ? '' : undefined"
    :data-hovered="hovered ? '' : undefined"
    :data-labelled="labelled ? '' : undefined"
    :data-quiet="quiet ? '' : undefined"
    :data-busy="busy ? '' : undefined"
    :data-strong="strong ? '' : undefined"
    :data-reached="reached ? '' : undefined"
    :data-flip="flip ? '' : undefined"
    :data-tone="tone"
    :data-raised="selected || hovered ? '' : undefined"
  >
    <template v-if="appearance === 'dot'">
      <span :class="styles.stem" />
      <span :class="styles.label" data-map-edge="" aria-hidden="true">
        <span :class="styles.name">{{ label }}</span>
        <b v-if="value != null || $slots.value" :class="styles.value"><slot name="value">{{ value }}</slot></b>
      </span>
      <span :class="styles.halo" />
      <span :class="styles.core" />
      <span :class="styles.flash" :data-on="flashOn ? '' : undefined" aria-hidden="true">{{ flash }}</span>
      <button v-if="clickable" type="button" :class="styles.hit" :aria-label="label" :aria-pressed="selected" v-bind="hover" @click="click" />
    </template>
    <template v-else-if="appearance === 'hub'">
      <span :class="styles.hub" />
      <span :class="styles.hubLabel" data-map-edge="" aria-hidden="true">{{ label }}</span>
    </template>
    <template v-else-if="appearance === 'puck'">
      <button v-if="clickable" type="button" :class="styles.puck" :aria-label="label" :aria-pressed="selected" v-bind="hover" @click="click">
        <IconBase :icon="icon ?? iconMapBike" :size="12" :stroke-width="1.7" :class="styles.glyph" aria-hidden="true" />
        <i v-if="!busy && !strong" :class="styles.free" />
        <span v-if="labelled" :class="styles.puckLabel" data-map-edge="">{{ label }}</span>
      </button>
      <span v-else :class="styles.puck" role="img" :aria-label="label">
        <IconBase :icon="icon ?? iconMapBike" :size="12" :stroke-width="1.7" :class="styles.glyph" aria-hidden="true" />
        <i v-if="!busy && !strong" :class="styles.free" />
      </span>
    </template>
    <template v-else-if="appearance === 'avatar'">
      <span :class="styles.bezel" />
      <svg :class="styles.ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle :class="styles.ringTrack" cx="22" cy="22" r="18.5" />
        <circle :class="styles.ringFill" cx="22" cy="22" r="18.5" transform="rotate(-90 22 22)" :stroke-dasharray="ring" />
      </svg>
      <Avatar :class="styles.face" :size="28" :aria-label="label" :variant="src ? 'image' : 'text'" :src="src" :initials="initials" :name="initials ? undefined : label" />
      <span v-if="chip != null || $slots.chip" :class="styles.chip" data-map-edge=""><slot name="chip">{{ chip }}</slot></span>
    </template>
    <template v-else-if="appearance === 'place'">
      <span :class="styles.tile" role="img" :aria-label="label">
        <IconBase :icon="icon ?? iconStore" :size="16" :stroke-width="1.7" :class="styles.tileIcon" aria-hidden="true" />
        <IconBase :icon="iconCheck" :size="16" :stroke-width="2.2" :class="styles.tileCheck" aria-hidden="true" />
      </span>
      <span :class="styles.placeLabel" data-map-edge="" aria-hidden="true">{{ label }}</span>
    </template>
    <template v-else-if="appearance === 'pin'">
      <span :class="styles.landing" />
      <span :class="styles.pad" />
      <span :class="styles.pinCore">
        <IconBase :icon="iconCheck" :size="11" :stroke-width="2.6" aria-hidden="true" />
      </span>
      <span :class="styles.tag" data-map-edge="">
        <IconBase :icon="icon ?? iconHome" :size="15" :stroke-width="1.7" aria-hidden="true" />
        <b>{{ label }}</b>
        <em v-if="detail != null || $slots.detail"><slot name="detail">{{ detail }}</slot></em>
      </span>
    </template>
  </div>
</template>
