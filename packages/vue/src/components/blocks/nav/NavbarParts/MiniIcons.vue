<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { clsx } from 'clsx';
import Ic from './Ic.vue';
import { NAV_MS, usePrefersReducedMotion } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const ICON_POOL = ['heart', 'globe', 'lock', 'cloud', 'cal', 'bookmark', 'music', 'map', 'pin', 'crown', 'fire', 'leaf', 'cube', 'mic', 'activity', 'star', 'bell', 'mail', 'home', 'chat', 'settings', 'search', 'user', 'swatch'];
const INITIAL_ICONS = ICON_POOL.slice(0, 16);

const rm = usePrefersReducedMotion();
const cells = ref(INITIAL_ICONS.map((icon, i) => ({ icon, hot: i === 5, sw: false })));
const timers = new Set<ReturnType<typeof setTimeout>>();
let id: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  if (rm.value) return;
  id = setInterval(() => {
    for (let n = 0; n < 2; n++) {
      const at = Math.floor(Math.random() * INITIAL_ICONS.length);
      cells.value[at]!.sw = true;
      const tm = setTimeout(() => {
        cells.value[at] = { icon: ICON_POOL[Math.floor(Math.random() * ICON_POOL.length)]!, hot: Math.random() < 0.35, sw: false };
        timers.delete(tm);
      }, NAV_MS.iconSwap);
      timers.add(tm);
    }
  }, NAV_MS.iconTick);
});
onBeforeUnmount(() => {
  clearInterval(id);
  timers.forEach(clearTimeout);
});
</script>

<template>
  <div :class="styles.mi4">
    <span v-for="(c, i) in cells" :key="i" :class="clsx(c.hot && styles.hot, c.sw && styles.sw)"><Ic :n="c.icon" /></span>
  </div>
</template>
