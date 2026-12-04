<script setup lang="ts">
import { computed } from 'vue';
import { highlightParts } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import Highlight from '../../../Highlight/Highlight.vue';
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';

/** A row's title (the match in bold) and its muted line. */
const props = defineProps<{ title: string; meta?: string; query: string }>();
const parts = computed(() => highlightParts(props.title, props.query));
</script>

<template>
  <span :class="styles.t">
    <span :class="styles.nm"
      ><template v-for="(p, i) in parts" :key="i"><Highlight v-if="p.match" tone="strong">{{ p.text }}</Highlight
      ><span v-else>{{ p.text }}</span></template></span
    >
    <span v-if="meta" :class="styles.m"><NarrowDash :text="meta" spaced decorative /></span>
  </span>
</template>
