<script setup lang="ts">
import { iconPlus } from '@orvain/icons';
import IconButton from '../../../IconButton/IconButton.vue';
import { enDataColor, widestGap } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useTip } from './colorRoot';
import ColorStopBar from './ColorStopBar.vue';
import type { PaintApi } from './usePaintStops';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The Stops section: overline, add button and the bar. Hidden for solid paint. */
const props = defineProps<{ paint: PaintApi }>();
const t = useMessages(enDataColor);
const tip = useTip();
</script>

<template>
  <div v-if="paint.state.type !== 'solid'" :class="styles.col">
    <div :class="styles.hd">
      <Text :size="14" weight="medium" tone="secondary" leading="inherit" :class="styles.grow">{{ t('data.color.stops') }}</Text>
      <IconButton :icon="iconPlus" shape="round" :size="28" :aria-label="t('data.color.addStop')" v-bind="tip(t('data.color.addStop'))" @click="props.paint.add(widestGap(props.paint.state.stops))" />
    </div>
    <ColorStopBar
      :stops="paint.state.stops"
      :cur="paint.state.cur"
      :fresh-id="paint.state.fresh"
      :add-at="paint.add"
      :remove-by-id="paint.remove"
      @select="paint.select"
      @move="(id: number, at: number) => paint.move(id, at)"
    />
  </div>
</template>
