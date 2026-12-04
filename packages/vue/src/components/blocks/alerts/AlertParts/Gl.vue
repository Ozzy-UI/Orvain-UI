<script setup lang="ts">
import { computed } from 'vue';
import IconBase from '../../../Icon/IconBase.vue';
import { ALERT_GLYPHS, type AlertGlyphName } from './glyphs';

/** A glyph of the alert, toast and insight blocks: an internal definition drawn through IconBase at the blocks' 1.6 stroke. */
const props = withDefaults(defineProps<{ n: string; size?: number }>(), { size: 24 });
const icon = computed(() => ALERT_GLYPHS[props.n as AlertGlyphName]);
</script>

<template>
  <IconBase :icon="icon" :size="size" :stroke-width="1.6" />
</template>
