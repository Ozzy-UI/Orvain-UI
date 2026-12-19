<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { clsx } from 'clsx';
import DotPicker from '../../../DotPicker/DotPicker.vue';
import Avatar from '../../../Avatar/Avatar.vue';
import Card from '../../../Card/Card.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import Text from '../../../Text/Text.vue';
import GlideBox from './GlideBox.vue';
import Ic from './Ic.vue';
import MediaTile from '../../../MediaTile/MediaTile.vue';
import { NAV_MS, usePrefersReducedMotion } from './hooks';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** How long a quote stays up before the next one (the bar under it counts it). */

const env = useNavbarEnv();
const c = computed(() => env.content.panels.customers);
const rm = usePrefersReducedMotion();
const at = ref(0);
const shown = ref(0);
const fade = ref(false);
const held = ref(false);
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
    rm.value ? 0 : NAV_MS.quoteFade,
  );
};
const q = computed(() => c.value.quotes[shown.value]!);
const face = computed(() => env.src(q.value.image));
</script>

<template>
  <div :class="styles.cup">
    <div>
      <Text as="p" :size="14" weight="semiBold" tone="muted" :class="styles.cuLabel">{{ c.label }}</Text>
      <GlideBox :class="clsx(styles.logos, styles.hlh)">
        <MediaTile v-for="l in c.logos" :key="l.name" as="button" layout="row" align="center" surface="card" size="lg" shared-highlight :class="styles.lg" :label="l.name" data-pl data-gi :data-go="l.name">
          <template #media><Ic :n="l.icon" :size="18" /></template>
        </MediaTile>
      </GlideBox>
    </div>
    <Card variant="soft" radius="xl" padding="lg" :class="styles.quote" @mouseenter="held = true" @mouseleave="held = false" @focusin="held = true" @focusout="held = false">
      <div :class="clsx(styles.qb, fade && styles.fade)">
        <Text as="blockquote" :size="14" weight="medium" :leading="1.6" tone="primary" :class="styles.qText">{{ `\u201C${q.quote}\u201D` }}</Text>
        <div :class="styles.quoteWho">
          <Avatar v-if="face" :size="28" variant="imageWithBg" :name="q.name" :src="face" alt="" />
          <Avatar v-else :size="28" variant="text" :name="q.name" />
          <span>
            <Text as="span" :size="12" weight="semiBold" tone="primary">{{ q.name }}</Text>
            <Text as="span" :size="12" weight="medium" tone="muted">{{ q.role }}</Text>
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
      <ProgressBar v-if="!rm" :key="at" size="2" track="soft" intent="neutral" :value="0" :duration="NAV_MS.quote" timer-direction="up" :paused="held" :aria-label="env.t('data.navbar.quotes')" @complete="go(at + 1)" />
    </Card>
  </div>
</template>
