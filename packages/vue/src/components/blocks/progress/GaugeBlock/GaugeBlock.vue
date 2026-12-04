<script lang="ts">
export interface GaugeBlockProps {
  /** The reading's name. Default "Roll". */
  label?: string;
  /** The line under it. */
  detail?: string;
  /** The end of the scale in degrees either side. Default 35. */
  max?: number;
  /** From here the reading is a warning. Default 25. */
  warn?: number;
  /** Where the reading starts, in degrees (negative is left). Default -4. */
  defaultValue?: number;
}
</script>

<script setup lang="ts">
import { iconAdd01, iconMinusRounded } from '@orvain/icons';
import { computed, onBeforeUnmount, watch } from 'vue';
import {
  clamp,
  createGaugeMachine,
  gaugeDial,
  gaugeDialAngle,
  gaugeDialLit,
  gaugeScale,
  gaugeWords,
  sliderKeyValue,
} from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import ProgressCar from '../ProgressParts/ProgressCar.vue';
import ProgressGlyph from '../ProgressParts/ProgressGlyph.vue';
import { RollText } from '../../../RollText';
import { useProgressDrag } from '../ProgressParts/useDrag';
import { useProgressHold } from '../ProgressParts/useHold';
import { useProgressStore } from '../ProgressParts/useStore';
import { useProgressText } from '../ProgressParts/useProgressText';

const DIAL = gaugeDial();

/**
 * Gauge, refined: the same ink dial, honest and operable. A dark card with a 40-dash ring
 * whose highlighted arc follows the reading (warning past the warn angle), a vehicle at the
 * centre, the reading rolling with its side and a Near limit note. A slider: drag the dial, arrow
 * keys, Home, End; the minus and plus buttons repeat when held.
 */
const props = withDefaults(defineProps<GaugeBlockProps>(), { label: undefined, detail: undefined, max: 35, warn: 25, defaultValue: -4 });
const emit = defineEmits<{
  /** The reading changed (drag, keys, buttons or the live feed). */
  valueChange: [value: number];
}>();
const t = useProgressText();
const scale = computed(() => gaugeScale(props.max, props.warn));
const words = computed(() => gaugeWords(t, scale.value));
const machine = createGaugeMachine({ max: props.max, value: props.defaultValue });
watch(() => props.max, (max) => machine.configure({ max }));
machine.listen({ onValueChange: (v) => emit('valueChange', v) });
onBeforeUnmount(machine.destroy);
const state = useProgressStore(machine.store);
const a = computed(() => state.value.value);

const near = computed(() => Math.abs(a.value) > props.warn);
const lit = computed(() => gaugeDialLit(a.value, scale.value));
const name = computed(() => props.label ?? t('data.progress.gauge.roll'));
const set = (v: number) => machine.user(clamp(v, -props.max, props.max));
const drag = useProgressDrag((e) => {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  set(gaugeDialAngle(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), scale.value));
});
const less = useProgressHold(() => set(a.value - 1), () => a.value <= -props.max);
const more = useProgressHold(() => set(a.value + 1), () => a.value >= props.max);
const onKey = (e: KeyboardEvent) => {
  const next = sliderKeyValue(e.key, false, a.value, { min: -props.max, max: props.max, step: 1, page: 5 });
  if (next === null) return;
  e.preventDefault();
  set(next);
};
</script>

<template>
  <div :class="styles.root">
    <div :class="[styles.mock, styles.mockGauge]">
      <div :class="styles.g0">
        <div :class="styles.top">
          <div :class="styles.lbl">
            <b>{{ name }}</b>
            <span>{{ detail ?? t('data.progress.gauge.detail', { max }) }}</span>
          </div>
          <div :class="styles.val">
            <span :class="styles.n"><RollText look="digits" :class="styles.roll" :value="`${Math.abs(a)}°`" /></span>
            <span :class="[styles.dir, near && styles.warn]">{{ near ? t('data.progress.gauge.nearLimit', { dir: words.dir(a) }) : words.dir(a) }}</span>
          </div>
        </div>
        <div
          :class="styles.dial"
          role="slider"
          tabindex="0"
          :aria-label="name"
          :aria-valuemin="-max"
          :aria-valuemax="max"
          :aria-valuenow="a"
          :aria-valuetext="words.text(a)"
          @keydown="onKey"
          v-on="drag"
        >
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <line v-for="(d, i) in DIAL.dashes" :key="d.index" :class="[styles.d, d.ref && styles.ref, lit[i]?.on && styles.on, lit[i]?.warn && styles.w]" :x1="d.x1" :y1="d.y1" :x2="d.x2" :y2="d.y2" />
            <line v-for="(l, i) in DIAL.limits" :key="i" :class="styles.lim" :x1="l.x1" :y1="l.y1" :x2="l.x2" :y2="l.y2" />
          </svg>
          <div :class="styles.car">
            <span :class="styles.hub" />
            <ProgressCar :width="64" :height="44" :stroke-width="2" :class="styles.carg" />
          </div>
        </div>
        <div :class="styles.step">
          <IconButton look="tertiary" intent="inverseOnDark" size="xsm" shape="round" :disabled="a <= -max" :aria-label="t('data.progress.gauge.further', { dir: words.dir(-1).toLowerCase() })" v-on="less"><ProgressGlyph :glyph="iconMinusRounded" /></IconButton>
          <span :class="styles.mx">{{ t('data.progress.gauge.limit', { max }) }}</span>
          <IconButton look="tertiary" intent="inverseOnDark" size="xsm" shape="round" :disabled="a >= max" :aria-label="t('data.progress.gauge.further', { dir: words.dir(1).toLowerCase() })" v-on="more"><ProgressGlyph :glyph="iconAdd01" /></IconButton>
        </div>
      </div>
    </div>
  </div>
</template>
