<script setup lang="ts">
import { iconCheck } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import Image from '../../../Image/Image.vue';
import { styles } from './styles';
import type { TourHeroKind } from './types';

/** A step's picture: the block's own photo, the devices drawn in the product's style, or a code snippet on a category tint. */
defineProps<{ kind: TourHeroKind; src?: string | undefined; copied: string }>();
</script>

<template>
  <template v-if="kind === 'photo'">
    <Image v-if="src" :src="src" alt="" :width="1000" :height="625" loading="eager" />
  </template>
  <div v-else-if="kind === 'devices'" :class="[styles.dh, styles.dhDev]">
    <div :class="styles.devs">
      <span :class="[styles.dev, styles.d1]"><i /></span>
      <span :class="[styles.dev, styles.d2]"><i /></span>
      <span :class="[styles.dev, styles.d3, styles.devOn]"><i /></span>
    </div>
  </div>
  <div v-else :class="[styles.dh, styles.dhCode]">
    <div :class="styles.snip">
      <span :class="styles.cp"><IconBase :icon="iconCheck" :size="12" />{{ copied }}</span>
      &lt;<em>PricingCard</em><!-- sample-text --><br />&nbsp;&nbsp;plan="team"<br />&nbsp;&nbsp;billing="yearly"<br />/&gt;
    </div>
  </div>
</template>
