<script lang="ts">
import type { LogoName } from '@orvain/assets';

/** One source in the stack. */
export interface AiSourceStackItem {
  key?: string;
  /** Its app logo (`github`, `slack`...). */
  app?: LogoName;
  /** Without an app: the first letter on a light tile (the site or title). */
  monogram?: string;
}

export interface AiSourceStackProps {
  /** The sources, in order. */
  sources: ReadonlyArray<AiSourceStackItem>;
  /** How many tiles are lit (read so far); the rest are not drawn yet. Default all. */
  lit?: number;
  /** Tiles shown before "+N". Default 4. */
  max?: number;
  /** Tile size: `xs` 18px (in a line) or `sm` 24px (a header). Default `xs`. */
  size?: 'xs' | 'sm';
  /** Spread the overlap shut, as on hover (the panel the stack belongs to is open). */
  open?: boolean;
  /** Names the stack ("6 sites"). Without it the stack is decorative and hidden from assistive tech. */
  label?: string;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import SourceTile from '../../../../internal/SourceTile.vue';
import Badge from '../../../Badge/Badge.vue';
import styles from '@orvain/styles/components/blocks/ai/AiSourceStack/AiSourceStack.module.css';

/**
 * AiSourceStack — overlapping app or site tiles for the sources an answer used.
 * `lit` adds the tiles one by one as sources are read; the tiles beyond `max`
 * fold into a soft "+N" badge. Hover, focus within or `open` closes the overlap.
 * The stack of the search, tool-call, context and memory blocks.
 */
const props = withDefaults(defineProps<AiSourceStackProps>(), { lit: undefined, max: 4, size: 'xs', open: false, label: undefined });
const shown = computed(() => props.sources.slice(0, props.max));
const extra = computed(() => props.sources.length - shown.value.length);
const on = computed(() => props.lit ?? props.sources.length);
</script>

<template>
  <span
    :class="styles.root"
    :data-size="size"
    :data-open="open ? '' : undefined"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : true"
  >
    <span v-for="(s, i) in shown.slice(0, on)" :key="s.key ?? i" :class="styles.slot">
      <SourceTile :app="s.app" :monogram="s.monogram" :size="size" />
    </span>
    <Badge v-if="extra > 0 && on > 0" :class="styles.more" size="2xs" intent="neutral" appearance="soft" pill>{{ `+${extra}` }}</Badge>
  </span>
</template>
