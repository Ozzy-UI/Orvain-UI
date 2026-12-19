<script setup lang="ts">
import { computed } from 'vue';
import type { IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import { styles } from './styles';

type Tone = 'ink' | 'blue' | 'violet' | 'green' | 'orange' | 'discord' | 'grey';
const INTENT: Record<Tone, IconTileIntent> = { ink: 'neutral', blue: 'brand', violet: 'purple', green: 'success', orange: 'warning', discord: 'neutral', grey: 'neutral' };

/** An icon on a flat tone square (no gradient): the shared IconTile `tone` look (`grey` is the outline square). */
const props = withDefaults(defineProps<{ icon?: IconSource | undefined; tone?: Tone | undefined; size?: 'lg' | 'md' | 'sm' | 'xs' }>(), { icon: undefined, tone: 'ink', size: 'lg' });
const box = computed(() => ({ lg: 36, md: 32, sm: 28, xs: 24 } as const)[props.size]);
const glyph = computed(() => ({ lg: 18, md: 17, sm: 15, xs: 12 })[props.size]);
// `.sq` is the hook the panels' layouts size and place it by; `.toneDiscord` + `.discord` are the brand fill.
const hook = computed(() => [styles.sq, props.tone === 'discord' && styles.toneDiscord, props.tone === 'discord' && styles.discord]);
</script>

<template>
  <IconTile :appearance="tone === 'grey' ? 'outline' : 'tone'" :intent="INTENT[tone ?? 'ink']" :size="box" :class="hook">
    <IconBase v-if="icon" :icon="icon" :size="glyph" />
  </IconTile>
</template>
