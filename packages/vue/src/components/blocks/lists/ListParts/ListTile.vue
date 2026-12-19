<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import type { ListTone } from './types';

/** An icon in a rounded square: the shared IconTile `tone` look. Internal to the list blocks. */
const props = withDefaults(defineProps<{ icon: IconSource; tone?: ListTone; size?: 'md' | 'sm' }>(), { tone: 'ink', size: 'md' });
const INTENT: Record<ListTone, IconTileIntent> = { ink: 'neutral', grey: 'neutral', brand: 'brand', success: 'success', danger: 'error' };
const SIZE = { md: 36, sm: 28 } as const;
const GLYPH = { md: 18, sm: 15 } as const;
</script>

<template>
  <IconTile :appearance="props.tone === 'grey' ? 'soft' : 'tone'" :intent="INTENT[props.tone]" :size="SIZE[props.size]">
    <IconBase :icon="props.icon" :size="GLYPH[props.size]" />
  </IconTile>
</template>
