<script setup lang="ts">
import type { CmGlyphKey } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import IconBase from '../../../Icon/IconBase.vue';
import { CM_GLYPHS } from './icons';

/** A block-internal glyph (a definition, never a name string). Its colour comes from `--cm-gl`:
 *  the icon draws with an inline `currentColor`, which a plain `color` rule cannot beat. */
withDefaults(defineProps<{ name: CmGlyphKey; className?: string; size?: number }>(), {
  className: undefined,
  size: 16,
});
</script>

<template>
  <IconBase :icon="CM_GLYPHS[name]" :size="size" :stroke-width="1.6" color="var(--cm-gl, currentColor)" :class="className ?? styles.ic" />
</template>
