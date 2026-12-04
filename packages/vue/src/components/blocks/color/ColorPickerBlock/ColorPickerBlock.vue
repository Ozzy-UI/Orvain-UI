<script lang="ts">
import type { SwatchData } from '../ColorKit/swatchTypes';

export interface ColorPickerBlockProps {
  /** The starting colour, `#RRGGBB`. */
  defaultColor?: string;
  recent?: SwatchData[];
  saved?: SwatchData[];
  width?: number;
}

export const PICKER_RECENT: SwatchData[] = ['#005CF8', '#FF8A1E', '#EC0D33', '#22C55E', '#FACC15', '#8B5CF6', '#38BDF8', '#4C4C4C'].map((hex) => ({ hex }));
export const PICKER_SAVED: SwatchData[] = [{ hex: '#005CF8', name: 'Brand primary' }, { hex: '#0B1F6B', name: 'Navy' }, { hex: '#FF9AC4', name: 'Blush' }];
</script>

<script setup lang="ts">
import { watch } from 'vue';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ColorArea from '../ColorKit/ColorArea.vue';
import ColorField from '../ColorKit/ColorField.vue';
import ColorSwatches from '../ColorKit/ColorSwatches.vue';
import ContrastSection from '../ColorKit/ContrastSection.vue';
import CopyButton from '../ColorKit/CopyButton.vue';
import Hr from '../ColorKit/Hr.vue';
import Panel from '../ColorKit/Panel.vue';
import PaintTypeSeg from '../ColorKit/PaintTypeSeg.vue';
import Sampler from '../ColorKit/Sampler.vue';
import StopsSection from '../ColorKit/StopsSection.vue';
import { provideColorRoot } from '../ColorKit/colorRoot';
import { useColorModel } from '../ColorKit/useColorModel';
import { usePaintStops } from '../ColorKit/usePaintStops';

/** Colour picker: paint type, stops, area, eyedropper beside hue and opacity, the value field, contrast on a background you choose, recent and saved colours. */
const props = withDefaults(defineProps<ColorPickerBlockProps>(), { defaultColor: '#005CF8', recent: () => PICKER_RECENT, saved: () => PICKER_SAVED, width: 340 });
const emit = defineEmits<{ colorChange: [hex: string, opacity: number] }>();
const t = useMessages(enDataColor);
const root = provideColorRoot();
const model = useColorModel({ hex: props.defaultColor });
const paint = usePaintStops(model, undefined, root.api);
watch(() => model.c, () => emit('colorChange', model.hex, model.c.a), { immediate: true });
</script>

<template>
  <Panel :width="props.width">
    <PaintTypeSeg :paint="paint" :model="model" />
    <StopsSection :paint="paint" />
    <ColorArea :model="model" :height="168" />
    <Sampler :model="model" />
    <ColorField :model="model" alpha>
      <template #trailing><CopyButton small :get="() => (model.c.a < 1 ? model.css() : model.hex)" :label="t('data.color.copyValue')" :tip="t('data.color.copyValue')" /></template>
    </ColorField>
    <Hr />
    <ContrastSection :model="model" />
    <Hr />
    <ColorSwatches :model="model" :label="t('data.color.recent')" :list="props.recent" recent />
    <ColorSwatches :model="model" :label="t('data.color.savedColours')" :list="props.saved" save />
  </Panel>
</template>
