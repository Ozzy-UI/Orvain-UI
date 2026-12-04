<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconCheckCircle, iconInfoCircle, iconWarningCircle } from './icons';
import { styles } from './shell';
import type { AuthTone } from './glyphs';

/** The approved status message: a tinted square, a title, a line and optional actions. Errors are announced; the rest are polite. */
const props = defineProps<{ tone: AuthTone; title: string }>();
defineSlots<{ default?(): unknown; actions?(): unknown }>();
const icon = computed(() => (props.tone === 'error' ? iconWarningCircle : props.tone === 'success' ? iconCheckCircle : iconInfoCircle));
const el = ref<HTMLElement | null>(null);
defineExpose({ el });
</script>

<template>
  <div ref="el" :class="clsx(styles.sal, props.tone === 'error' ? styles.stError : props.tone === 'success' ? styles.stSuccess : styles.stInfo)" :role="props.tone === 'error' ? 'alert' : 'status'" tabindex="-1">
    <span :class="styles.salTile" aria-hidden="true"><IconBase :icon="icon" :size="16" /></span>
    <div :class="styles.salTxt">
      <p :class="styles.salTtl">{{ props.title }}</p>
      <p v-if="$slots.default" :class="styles.salBd"><slot /></p>
      <div v-if="$slots.actions" :class="styles.salAct"><slot name="actions" /></div>
    </div>
  </div>
</template>
