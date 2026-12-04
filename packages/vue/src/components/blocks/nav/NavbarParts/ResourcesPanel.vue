<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import Badge from '../../../Badge/Badge.vue';
import MediaTile from '../../../MediaTile/MediaTile.vue';
import MegaMenuLinkColumn from '../../../MegaMenuPanel/MegaMenuLinkColumn.vue';
import GlideBox from './GlideBox.vue';
import Row2 from './Row2.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import Stack from '../../../Stack/Stack.vue';

const env = useNavbarEnv();
const r = computed(() => env.content.panels.resources);
</script>

<template>
  <GlideBox :class="clsx(styles.rp, styles.hlh)">
    <Stack :gap="10">
      <Badge appearance="soft" intent="success" size="xs" pill status-dot :class="styles.rel">{{ r.release }}</Badge>
      <div :class="styles.arts">
        <MediaTile
          v-for="a in r.articles"
          :key="a.title"
          as="button"
          surface="card"
          shared-highlight
          wrap
          ratio="200 / 96"
          :class="styles.art"
          :src="env.src(a.image)"
          :framed="!env.src(a.image)"
          :label="a.title"
          :meta="a.meta"
          data-pl
          data-gi
          :data-go="a.title"
        >
          <template v-if="!env.src(a.image)" #media><span /></template>
        </MediaTile>
      </div>
    </Stack>
    <MegaMenuLinkColumn size="sm" :title="r.label" :links="r.links.map((x) => ({ label: x.title }))">
      <template #link="{ index }"><Row2 :row="r.links[index]!" /></template>
    </MegaMenuLinkColumn>
  </GlideBox>
</template>
