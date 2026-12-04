<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import MegaMenuLinkColumn from '../../../MegaMenuPanel/MegaMenuLinkColumn.vue';
import type { NavbarPreviewKey } from '@orvain/utils';
import GlideBox from './GlideBox.vue';
import Ic from './Ic.vue';
import PreviewStage from './PreviewStage.vue';
import Row2 from './Row2.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const env = useNavbarEnv();
const p = computed(() => env.content.panels.products);
const kind = ref<NavbarPreviewKey>('blocks');
const pv = computed(() => p.value.previews[kind.value]);
</script>

<template>
  <div :class="styles.pp">
    <GlideBox :class="clsx(styles.pcols, styles.hlh)">
      <MegaMenuLinkColumn v-for="col in p.columns" :key="col.label" size="sm" :title="col.label" :links="col.rows.map((r) => ({ label: r.title }))">
        <template #link="{ index }"><Row2 :row="col.rows[index]!" @preview="kind = $event" /></template>
      </MegaMenuLinkColumn>
    </GlideBox>
    <div :class="styles.prev">
      <PreviewStage :kind="kind" />
      <div :class="styles.pvCap">
        <span>{{ pv.caption }}</span>
        <span :class="styles.lnkText"><FlatButton pill variant="quiet" size="2xs" bare inherit icon-motion="nudge" :left-icon="false" data-pl :data-go="pv.action">{{ p.open }}<template #swapRightIcon><Ic n="arrowR" :size="14" /></template></FlatButton></span>
      </div>
    </div>
  </div>
</template>
