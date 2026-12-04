<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { clsx } from 'clsx';
import DotPicker from '../../../DotPicker/DotPicker.vue';
import Av from './Av.vue';
import GlideBox from './GlideBox.vue';
import Ic from './Ic.vue';
import MediaTile from '../../../MediaTile/MediaTile.vue';
import { usePrefersReducedMotion } from './hooks';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const env = useNavbarEnv();
const c = computed(() => env.content.panels.customers);
const rm = usePrefersReducedMotion();
const at = ref(0);
const shown = ref(0);
const fade = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const go = (n: number) => {
  const i = (n + c.value.quotes.length) % c.value.quotes.length;
  at.value = i;
  fade.value = true;
  clearTimeout(timer);
  timer = setTimeout(
    () => {
      shown.value = i;
      fade.value = false;
    },
    rm.value ? 0 : 180,
  );
};
const q = computed(() => c.value.quotes[shown.value]!);
</script>

<template>
  <div :class="styles.cup">
    <div>
      <p :class="styles.ovl">{{ c.label }}</p>
      <GlideBox :class="clsx(styles.logos, styles.hlh)">
        <MediaTile v-for="l in c.logos" :key="l.name" as="button" layout="row" align="center" surface="card" size="lg" shared-highlight :class="styles.lg" :label="l.name" data-pl data-gi :data-go="l.name">
          <template #media><Ic :n="l.icon" :size="18" /></template>
        </MediaTile>
      </GlideBox>
    </div>
    <div :class="clsx(styles.qc, rm && styles.still)">
      <div :class="clsx(styles.qb, fade && styles.fade)">
        <blockquote>{{ q.quote }}</blockquote>
        <div :class="styles.who">
          <Av :image="q.image" :name="q.name" size="sm" />
          <span>
            <b>{{ q.name }}</b>
            <span>{{ q.role }}</span>
          </span>
        </div>
      </div>
      <DotPicker
        :class="styles.qd"
        :aria-label="env.t('data.navbar.quotes')"
        :labels="c.quotes.map((_, i) => env.t('data.navbar.quoteOf', { index: i + 1, count: c.quotes.length }))"
        :value="at"
        @pick="go"
      />
      <span :class="styles.qhl" aria-hidden="true">
        <i :key="at" @animationend="!rm && go(at + 1)" />
      </span>
    </div>
  </div>
</template>
