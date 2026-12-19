<script setup lang="ts">
import { iconLaptop, iconSmartphone, iconTablet } from '@orvain/icons';
import Badge from '../../../Badge/Badge.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import Image from '../../../Image/Image.vue';
import Text from '../../../Text/Text.vue';
import { styles } from './styles';
import type { TourHeroKind } from './types';

/** A step's picture: the block's own photo, the devices as icon tiles, or a code snippet with its "Copied" badge. */
defineProps<{ kind: TourHeroKind; src?: string | undefined; copied: string }>();
</script>

<template>
  <template v-if="kind === 'photo'">
    <Image v-if="src" :src="src" alt="" :width="1000" :height="625" loading="eager" />
  </template>
  <div v-else-if="kind === 'devices'" :class="styles.dh">
    <div :class="styles.devs">
      <IconTile appearance="outline" :size="48" shape="rounded" :icon="iconLaptop" />
      <IconTile appearance="outline" :size="48" shape="rounded" :icon="iconTablet" />
      <IconTile appearance="soft" :size="48" shape="rounded" :icon="iconSmartphone" />
    </div>
  </div>
  <div v-else :class="styles.dh">
    <div :class="styles.snip">
      <Badge :class="styles.cp" size="xs" pill appearance="soft" intent="success">{{ copied }}</Badge>
      <Text as="div" family="mono" :size="12" weight="medium" tone="secondary" leading="relaxed">
        &lt;<em>PricingCard</em><!-- sample-text --><br />&nbsp;&nbsp;plan="team"<br />&nbsp;&nbsp;billing="yearly"<br />/&gt;
      </Text>
    </div>
  </div>
</template>
