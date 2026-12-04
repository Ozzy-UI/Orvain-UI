<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import IconBase from '../../../Icon/IconBase.vue';
import { GROUP_GLYPHS, type GroupGlyph } from './glyphs';

/** A block-internal glyph (a definition, never a name string). */
defineProps<{ name: GroupGlyph }>();
</script>

<template>
  <IconBase :icon="GROUP_GLYPHS[name]" :size="16" :stroke-width="1.6" :class="styles.ic" />
</template>
