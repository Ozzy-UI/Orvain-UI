<script setup lang="ts">
import { ref, watch } from 'vue';
import { clsx } from 'clsx';
import type { NavbarPreviewKey } from '@orvain/utils';
import MiniIcons from './MiniIcons.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The brand ramp, read from the colour tokens so the bars follow the theme. */
const TOKEN_STEPS = [100, 200, 300, 400, 500, 600, 700, 800];
const SHOWN_STEP = 600;
const stepVar = (n: number) => `--orvain-color-brand-primary-${n}`;
defineProps<{ kind: NavbarPreviewKey }>();

/** The live value of the shown step, read once the bars are on the page. */
const tokensEl = ref<HTMLElement | null>(null);
const value = ref('');
watch(
  tokensEl,
  (el) => {
    if (el) value.value = getComputedStyle(el).getPropertyValue(stepVar(SHOWN_STEP)).trim().toUpperCase();
  },
  { flush: 'post', immediate: true },
);
</script>

<template>
  <div v-if="kind === 'blocks'" :class="styles.mb">
    <i v-for="i in 9" :key="i" :style="{ '--d': `${((i - 1) * 0.45).toFixed(2)}s` }"><b /><s /><s /></i>
  </div>
  <MiniIcons v-else-if="kind === 'icons'" />
  <div v-else-if="kind === 'tokens'" ref="tokensEl" :class="styles.mtW">
    <div :class="styles.mt">
      <i v-for="(n, i) in TOKEN_STEPS" :key="n" :style="{ '--c': `var(${stepVar(n)})`, '--d': `${(i * 0.09).toFixed(2)}s` }" />
    </div>
    <div :class="styles.mtL">
      <span>brand.{{ SHOWN_STEP }}</span>
      <span :class="styles.tn">{{ value }}</span>
    </div>
  </div>
  <div v-else-if="kind === 'themes'" :class="styles.mth">
    <div :class="styles.card3">
      <div v-for="c in (['l', 'd'] as const)" :key="c" :class="clsx(styles.f, styles[c])">
        <div :class="styles.r">
          <i :class="styles.a" />
          <span><s /><s :class="styles.s2" /></span>
        </div>
        <s />
        <s :class="styles.l2" />
        <span :class="styles.b" />
      </div>
    </div>
  </div>
  <div v-else-if="kind === 'figma'" :class="styles.mfg">
    <div :class="styles.lay">
      <span :class="styles.sel" />
      <i v-for="(p, i) in [0, 8, 8, 16, 8, 0]" :key="i" :style="{ '--p': `${p}px` }" />
    </div>
    <div :class="styles.cv">
      <span :class="clsx(styles.fr, styles.f1)" />
      <span :class="clsx(styles.fr, styles.f2)" />
      <span :class="clsx(styles.fr, styles.f3)" />
      <span :class="styles.selbox" />
    </div>
  </div>
  <div v-else :class="styles.mtp">
    <div :class="styles.top"><i /><i /><i /></div>
    <div :class="styles.vp">
      <div :class="styles.pg">
        <span :class="styles.hero" />
        <s />
        <s :class="styles.s2" />
        <span :class="styles.g2"><i /><i /><i /><i /></span>
        <s />
        <s :class="styles.s2" />
        <span :class="clsx(styles.hero, styles.h2)" />
        <s />
        <s :class="styles.s2" />
      </div>
    </div>
  </div>
</template>
