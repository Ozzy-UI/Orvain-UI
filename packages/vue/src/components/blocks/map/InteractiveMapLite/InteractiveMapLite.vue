<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, getCurrentInstance, onBeforeUnmount, ref, watchEffect } from 'vue';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { enGeneralMap, type MapHeatPoint } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { prefersReducedMotion } from '../../../../internal/exitAnimation';
import Logo from '../../../Asset/Logo.vue';
import GeoMap from '../../../GeoMap/GeoMap.vue';
import ChartState from '../../../Chart/ChartState.vue';
import MapCallout from '../../../MapCallout/MapCallout.vue';
import MapMarker from '../../../MapMarker/MapMarker.vue';
import Tag from '../../../Tag/Tag.vue';
import shell from '@orvain/styles/components/blocks/map/MapShell.module.css';
import styles from '@orvain/styles/components/blocks/map/InteractiveMapLite/InteractiveMapLite.module.css';

export interface InteractiveMapLitePlace {
  key: string;
  /** The place's name ("New York"). */
  name: string;
  /** [longitude, latitude]. */
  at: [number, number];
  /** Its number: drives the heat and the marker's size. */
  value: number;
  /** How the value reads in the callout ("$212k"). Default the number. */
  display?: string;
}

/**
 * InteractiveMapLite — the free version of InteractiveMap: a header and the
 * dotted world map, warm where the values are, with a marker per place and
 * one callout that moves from place to place on its own (every few seconds)
 * and to whichever marker is hovered or focused. Under reduced motion it
 * stays on the first place until one is hovered.
 */
export interface InteractiveMapLiteProps {
  /** "Sales by city". */
  title: string;
  /** "Stripe · November so far". */
  subtitle?: string;
  /** The app the numbers come from (its tile). */
  app?: LogoName;
  places: InteractiveMapLitePlace[];
  /** Shows the Live pill. Default true. */
  live?: boolean;
  /** Milliseconds the callout stays on a place. Default 3200; 0 keeps it still. */
  interval?: number;
  /** The map's name for assistive tech. Default the title. */
  mapLabel?: string;
  /** `ready` (default), or `loading`, `empty` (also shown when `places` is empty) and `error`: the shared in-block state in the map's place, same height. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
}

const props = withDefaults(defineProps<InteractiveMapLiteProps>(), { live: true, interval: 3200, state: 'ready' });
const emit = defineEmits<{ retry: [] }>();
// The Retry pill shows only when the parent listens.
const inst = getCurrentInstance();
const canRetry = () => !!inst?.vnode.props?.onRetry;
const view = computed(() => (props.state !== 'ready' ? props.state : props.places.length === 0 ? 'empty' : 'ready'));
const t = useMessages(enGeneralMap);
const active = ref(0);
const hovered = ref<string | null>(null);
const max = computed(() => Math.max(1, ...props.places.map((p) => p.value)));
const heat = computed<MapHeatPoint[]>(() =>
  props.places.map((p) => ({ at: p.at, value: p.value })),
);
const shown = computed(() => props.places[Math.min(active.value, props.places.length - 1)]);
const radius = (v: number) => 4 + Math.sqrt(Math.max(0, v) / max.value) * 5;

let timer: ReturnType<typeof setInterval> | undefined;
watchEffect((onCleanup) => {
  if (!props.interval || hovered.value || props.places.length < 2 || prefersReducedMotion()) return;
  timer = setInterval(
    () => (active.value = (active.value + 1) % props.places.length),
    props.interval,
  );
  onCleanup(() => clearInterval(timer));
});
onBeforeUnmount(() => clearInterval(timer));

const onHover = (key: string, i: number, on: boolean) => {
  hovered.value = on ? key : null;
  if (on) active.value = i;
};
</script>

<template>
  <div :class="clsx(shell.tray, styles.root)">
    <div :class="clsx(shell.card, styles.card)">
      <header :class="clsx(shell.header, styles.header)">
        <div :class="clsx(shell.top, styles.top)">
          <Logo v-if="app" :name="app" appearance="tile" tile-size="md" />
          <div :class="shell.titles">
            <span :class="shell.title">{{ title }}</span>
            <span v-if="subtitle != null" :class="clsx(shell.sub, styles.sub)">{{ subtitle }}</span>
          </div>
          <Tag v-if="live" raised size="sm" :class="styles.live" role="status">{{ t('general.map.live') }}</Tag>
        </div>
      </header>
      <ChartState v-if="view !== 'ready'" illustration="location-filled-floor" :class="styles.state" :state="view" family="media" :name="title" :retry="canRetry()" @retry="emit('retry')" />
      <GeoMap v-else appearance="dots" :label="mapLabel ?? title" :heat="heat" :class="styles.map">
        <MapMarker
          v-for="(p, i) in places"
          :key="p.key"
          :at="p.at"
          :label="p.name"
          :radius="radius(p.value)"
          :selected="shown?.key === p.key"
          :hovered="hovered === p.key"
          @hover-change="(on: boolean) => onHover(p.key, i, on)"
          @click="active = i"
        />
        <MapCallout
          v-if="shown"
          :key="shown.key"
          :at="shown.at"
          :label="shown.name"
          placement="above"
          width="var(--orvain-map-layout-lite-callout-width)"
          :class="styles.callout"
        >
          <Text as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate full-text-on-hover :class="styles.place">{{ shown.name }}</Text>
          <b :class="styles.value">{{ shown.display ?? shown.value.toLocaleString() }}</b>
        </MapCallout>
      </GeoMap>
    </div>
  </div>
</template>
