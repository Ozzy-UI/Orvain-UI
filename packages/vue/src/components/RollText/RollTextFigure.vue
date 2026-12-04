<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, watch, type StyleValue } from 'vue';
import { clsx } from 'clsx';
import { rollTextChars, rollTextDigits, rollTextDirection, rollTextShape, type RollTextChar } from '@orvain/utils';
import styles from '@orvain/styles/components/RollText/RollText.module.css';
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';
import type { RollTextProps } from './RollText.vue';

/** The figure RollText draws (internal): RollText adds the sentence around it. */
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const cls = computed(() => attrs.class as string | undefined);
const style = computed(() => attrs.style as StyleValue | undefined);
const props = withDefaults(defineProps<Omit<RollTextProps, 'sentence' | 'strong'>>(), { look: 'roll', direction: 'auto' });

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** A place that turns again within this many ms swaps in place: a roll that never finishes is unreadable. */
const TURN_MS = 420;

const reducedMotion = (): boolean => {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};
const dirOf = (prev: string | null, next: string): 1 | -1 =>
  props.direction === 'up' ? 1 : props.direction === 'down' ? -1 : rollTextDirection(prev, next);

const text = computed(() => String(props.value));

/* roll: replay the whole value's entrance */
const el = ref<HTMLSpanElement | null>(null);
watch(text, async (next, before) => {
  if (props.look !== 'roll') return;
  await nextTick();
  const node = el.value;
  if (!node) return;
  node.classList.toggle(styles.down as string, dirOf(before, next) < 0);
  node.classList.remove(styles.play as string);
  void node.offsetWidth;
  node.classList.add(styles.play as string);
});

/* digits: a new shape shows zeros first, then rolls up */
const rolled = ref<string | null>(props.rollOnMount ? null : text.value);
const still = computed(() => !!props.instant || reducedMotion());
const fromZero = computed(
  () => props.look === 'digits' && !still.value && rolled.value !== text.value && (rolled.value === null || rollTextShape(rolled.value) !== rollTextShape(text.value)),
);
let frame = 0;
watch(
  [text, fromZero],
  () => {
    if (props.look !== 'digits' || rolled.value === text.value) return;
    cancelAnimationFrame(frame);
    if (!fromZero.value) {
      rolled.value = text.value;
      return;
    }
    const target = text.value;
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        rolled.value = target;
      });
    });
  },
  { immediate: true },
);
onBeforeUnmount(() => cancelAnimationFrame(frame));
const turned = new Map<string, { digit: number; at: number }>();
const digitCells = computed(() => {
  const shape = rollTextShape(text.value);
  const now = typeof performance === 'undefined' ? 0 : performance.now();
  return rollTextDigits(fromZero.value ? shape : text.value).map((c) => {
    const key = `${shape}-${c.key}`;
    let fast = false;
    if (c.digit != null) {
      const was = turned.get(key);
      if (was && was.digit !== c.digit && now - was.at < TURN_MS) fast = true;
      if (!was || was.digit !== c.digit) turned.set(key, { digit: c.digit, at: now });
    }
    return { ...c, key, fast };
  });
});

/* chars: only the characters that changed roll in */
const charCells = ref<RollTextChar[]>(rollTextChars(null, text.value));
watch(
  text,
  (next, before) => {
    charCells.value = rollTextChars(before, next, dirOf(before, next), !reducedMotion());
  },
  { flush: 'sync' },
);
</script>

<template>
  <!-- settle: a new span for each value, so its entrance plays again -->
  <span v-if="look === 'settle'" :key="text" :class="clsx(styles.settle, cls)" :style="style">{{ text }}</span>
  <span
    v-else-if="look === 'digits'"
    :class="clsx(styles.digits, quick && styles.quick, still && styles.instant, cls)"
    :style="style"
    :data-value="text"
  >
    <span :class="styles.track" aria-hidden="true">
      <template v-for="c in digitCells" :key="c.key">
        <span v-if="c.digit == null" :class="styles.ch">{{ c.char }}</span>
        <span v-else :class="styles.dg">
          <span :class="styles.strip" :style="{ transform: `translateY(-${c.digit * 10}%)`, ...(c.fast ? { transitionDuration: '0s' } : {}) }">
            <span v-for="d in DIGITS" :key="d">{{ d }}</span>
          </span>
        </span>
      </template>
    </span>
    <VisuallyHidden v-if="!decorative">{{ label ?? text }}</VisuallyHidden>
  </span>
  <span
    v-else-if="look === 'chars'"
    :class="clsx(styles.chars, cls)"
    :style="style"
  >
    <span
      v-for="(c, i) in charCells"
      :key="`${i}:${c.ch}`"
      :class="c.move === 'up' ? styles.up : c.move === 'down' ? styles.dn : undefined"
      aria-hidden="true"
    >{{ c.ch }}</span>
    <VisuallyHidden v-if="!decorative">{{ label ?? text }}</VisuallyHidden>
  </span>
  <span v-else ref="el" :class="cls" :style="style">{{ text }}</span>
</template>
