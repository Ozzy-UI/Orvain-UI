<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/DotPicker/DotPicker.module.css';

export interface DotPickerProps {
  /** The accessible name of each dot ("Slide 1: Villa Anaya"), one per dot. */
  labels: readonly string[];
  /** Index of the first dot in view. `-1` marks none. */
  value: number;
  /** How many dots are in view, from `value` (a carousel showing three slides). Default 1. */
  span?: number;
  /** `horizontal` (default) or `vertical`. */
  orientation?: 'horizontal' | 'vertical';
  /** `dot` (default): 6px dots, with a soft capsule sliding over the ones in view. `bar`: the thin
   *  segments of a story reel; a segment in `seen` is full, and the current one fills to `progress`.
   *  `pill`: step dots, the current one a 20px brand pill (a tour's "step 2 of 4"). */
  shape?: 'dot' | 'bar' | 'pill';
  /** Only shows where you are: the dots are not buttons and take no focus (`labels` then only sets
   *  how many there are). The group is an image; name it with `aria-label`. */
  readOnly?: boolean;
  /** `default`, or `onPhoto` for a picker laid over a picture (light marks, white focus ring). */
  tone?: 'default' | 'onPhoto';
  /** `shape="bar"`: the indexes already seen. */
  seen?: readonly number[];
  /** `shape="bar"`: how far the current segment has filled, 0 to 1. */
  progress?: number;
  /** `shape="bar"`, horizontal: the segments share the full width (the scrub bar under a photo). */
  stretch?: boolean;
}

const props = withDefaults(defineProps<DotPickerProps>(), {
  span: 1,
  orientation: 'horizontal',
  shape: 'dot',
  readOnly: false,
  tone: 'default',
  seen: undefined,
  progress: 0,
  stretch: false,
});

/** Fires with the index of the dot picked, by click, Enter or Space. */
const emit = defineEmits<{ pick: [index: number] }>();

const root = ref<HTMLDivElement | null>(null);
const capsule = ref<HTMLSpanElement | null>(null);
const vertical = computed(() => props.orientation === 'vertical');
const last = computed(() => props.value + Math.max(1, props.span) - 1);

function place() {
  const dots = root.value?.querySelectorAll<HTMLElement>('button');
  const cap = capsule.value;
  if (!dots?.length || !cap || props.value < 0) return;
  const a = dots[props.value];
  const b = dots[Math.min(last.value, dots.length - 1)];
  if (!a || !b) return;
  if (vertical.value) {
    cap.style.transform = `translateY(${a.offsetTop}px)`;
    cap.style.height = `${b.offsetTop + b.offsetHeight - a.offsetTop}px`;
  } else {
    cap.style.transform = `translateX(${a.offsetLeft}px)`;
    cap.style.width = `${b.offsetLeft + b.offsetWidth - a.offsetLeft}px`;
  }
}
onMounted(place);
watch([() => props.value, last, vertical, () => props.labels.length], () => nextTick(place), { flush: 'post' });

function isCurrent(index: number): boolean {
  return props.shape === 'bar' ? index === props.value : index >= props.value && index <= last.value;
}

function dotClass(index: number) {
  return clsx(
    styles.dot,
    props.shape === 'bar' && props.seen?.includes(index) && index !== props.value && styles.seen,
    props.shape === 'bar' && index === props.value && styles.progress,
  );
}

function onKeydown(event: KeyboardEvent) {
  const dots = Array.from(root.value?.querySelectorAll<HTMLElement>('button') ?? []);
  const at = dots.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const prev = vertical.value ? 'ArrowUp' : 'ArrowLeft';
  const next = vertical.value ? 'ArrowDown' : 'ArrowRight';
  let to = -1;
  if (event.key === prev) to = Math.max(0, at - 1);
  else if (event.key === next) to = Math.min(dots.length - 1, at + 1);
  else if (event.key === 'Home') to = 0;
  else if (event.key === 'End') to = dots.length - 1;
  if (to < 0) return;
  event.preventDefault();
  dots[to]?.focus();
}
</script>

<!--
  A dot per slide, step or segment, as a group of buttons: the one in view is dark (`aria-current`),
  and a soft capsule slides over the dots in view. Arrow keys, Home and End move focus between the
  dots (every dot stays a tab stop); Enter or Space picks. Name the group with `aria-label`.
-->
<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- arrow keys of the dot buttons bubble to the group -->
  <div
    ref="root"
    :role="readOnly ? 'img' : 'group'"
    :class="
      clsx(
        styles.root,
        vertical ? styles.vertical : styles.horizontal,
        shape === 'bar' && styles.bar,
        shape === 'bar' && stretch && !vertical && styles.stretch,
        shape === 'pill' && styles.pill,
        readOnly && styles.readOnly,
        tone === 'onPhoto' && styles.onPhoto,
      )
    "
    @keydown="onKeydown"
  >
    <span v-if="shape === 'dot'" ref="capsule" :class="styles.capsule" aria-hidden="true" />
    <template v-if="readOnly">
      <span v-for="(_, index) in labels" :key="index" :class="styles.dot" :data-current="isCurrent(index) ? '' : undefined">
        <span :class="styles.mark" />
      </span>
    </template>
    <button
      v-for="(label, index) in readOnly ? [] : labels"
      :key="index"
      type="button"
      :class="dotClass(index)"
      :style="shape === 'bar' && index === value ? { '--dp-progress': String(progress) } : undefined"
      :aria-label="label"
      :aria-current="isCurrent(index)"
      @click="emit('pick', index)"
    >
      <span :class="styles.mark"><span v-if="shape === 'bar'" :class="styles.fill" /></span>
    </button>
  </div>
</template>
