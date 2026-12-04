<script setup lang="ts">
import { inject } from 'vue';
import { colorRootStateKey } from './colorRoot';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import Tooltip from '../../../Tooltip/Tooltip.vue';

/** Root of every colour block: the container-query host, the live region and the tip layer. Internal. */
const root = inject(colorRootStateKey)!;
defineSlots<{ default?: () => unknown }>();
const setHost = (el: unknown) => (root.hostRef.value = el as HTMLDivElement | null);
const setTip = (el: unknown) => (root.tipRef.value = el as HTMLDivElement | null);
</script>

<template>
  <div :ref="setHost" :class="styles.root">
    <slot />
    <div v-if="root.tip.value" :ref="setTip" :class="[styles.tip, root.pos.value?.on && styles.tipOn]" :style="{ left: `${root.pos.value?.left ?? 0}px`, top: `${root.pos.value?.top ?? 0}px`, visibility: root.pos.value ? 'visible' : 'hidden' }" aria-hidden="true"><Tooltip size="xs" theme="dark" :tail="false">{{ root.tip.value.text }}</Tooltip></div>
    <VisuallyHidden live :role="null">{{ root.live.value }}</VisuallyHidden>
  </div>
</template>
