<script setup lang="ts">
import { ref, useId, watch } from 'vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import ColorSwatch from '../../../ColorSwatch/ColorSwatch.vue';
import ColorSwatchGroup from '../../../ColorSwatchGroup/ColorSwatchGroup.vue';
import { iconPlus } from '@orvain/icons';
import { type Rgb, enDataColor, hexToRgb, hsvaSame, rgbCss, roundAlpha } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTipWithin } from './colorRoot';
import type { SwatchData } from './swatchTypes';
import type { ColorModel } from './useColorModel';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
const FRESH_MS = 400;

/** Circle swatches as an APG radio group; the one that matches the model is ringed. */
const props = withDefaults(
  defineProps<{
    model: ColorModel;
    label: string;
    list: SwatchData[];
    /** A + button saves the current colour; Delete removes the focused one. */
    save?: boolean;
    /** New committed colours go first (up to `max`). */
    recent?: boolean;
    max?: number;
    /** The ring gap colour when the swatches sit on something other than the card. */
    gap?: string;
  }>(),
  { save: false, recent: false, max: 8, gap: undefined },
);
const emit = defineEmits<{ pick: [x: SwatchData]; listChange: [list: SwatchData[]]; 'update:list': [list: SwatchData[]] }>();
const t = useMessages(enDataColor);
const tip = useTipWithin();
const { say } = useColorRoot();
const list = ref<SwatchData[]>([...props.list]);
const fresh = ref(-1);
const nudged = ref(-1);
const group = ref<{ $el: HTMLElement } | null>(null);
const saveBtn = ref<{ $el: HTMLElement } | null>(null);
const labelId = useId();
const name = useId();
const match = (x: SwatchData) => hsvaSame(props.model.c, x.hex, x.a ?? 1);
const on = () => list.value.findIndex(match);
const buttons = () => Array.from(group.value?.$el.querySelectorAll<HTMLInputElement>('input') ?? []);
const apply = (l: SwatchData[]) => {
  list.value = l;
  emit('listChange', l);
  emit('update:list', l);
};
const fillOf = (x: SwatchData) => {
  if (x.a == null || x.a >= 1) return x.hex;
  const c = rgbCss(hexToRgb(x.hex) as Rgb, x.a);
  return `linear-gradient(${c}, ${c}), repeating-conic-gradient(var(--ck-chka) 0 25%, var(--ck-chkb) 0 50%) 0 0 / 8px 8px`;
};
const pick = (i: number) => {
  const x = list.value[i];
  if (!x) return;
  props.model.setHex(x.hex, x.a ?? 1, 'swatch');
  props.model.commit('swatch');
  emit('pick', x);
  say(t('data.color.picked', { name: x.name ?? x.hex }));
};
let seen = props.model.commits;
watch(
  () => props.model.commits,
  (n) => {
    if (!props.recent || n === seen) return;
    seen = n;
    if (props.model.lastCommit === 'swatch') return;
    const cur: SwatchData = { hex: props.model.hex, a: roundAlpha(props.model.c.a) };
    if (list.value[0] && match(list.value[0])) return;
    const next = [cur, ...list.value.filter((x) => !match(x))].slice(0, props.max);
    fresh.value = 0;
    apply(next);
    setTimeout(() => (fresh.value = -1), FRESH_MS);
  },
);
const onKeydown = (e: KeyboardEvent) => {
  // Delete removes a saved colour; the group itself walks the swatches with the arrows.
  if (!props.save || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
  const b = (e.target as HTMLElement).closest('input');
  if (!b) return;
  const i = buttons().indexOf(b);
  e.preventDefault();
  const gone = list.value[i];
  if (!gone) return;
  apply(list.value.filter((_, k) => k !== i));
  say(t('data.color.removedSaved', { hex: gone.hex }));
  requestAnimationFrame(() => {
    const nb = buttons();
    if (nb.length) nb[Math.min(i, nb.length - 1)]?.focus();
    else saveBtn.value?.$el.focus();
  });
};
const onSave = () => {
  const cur: SwatchData = { hex: props.model.hex, a: roundAlpha(props.model.c.a) };
  const k = list.value.findIndex(match);
  if (k >= 0) {
    nudged.value = k;
    setTimeout(() => (nudged.value = -1), FRESH_MS);
    say(t('data.color.alreadySaved', { hex: cur.hex }));
    return;
  }
  apply([...list.value, cur]);
  fresh.value = list.value.length - 1;
  setTimeout(() => (fresh.value = -1), FRESH_MS);
  say(t('data.color.saved', { hex: cur.hex }));
};
</script>

<template>
  <div :class="styles.col" :style="gap ? { '--color-swatch-gap': gap } : undefined">
    <div :class="styles.hd">
      <Text :id="labelId" :size="14" weight="medium" tone="secondary" leading="inherit" :class="styles.grow">{{ label }}</Text>
      <FlatButton v-if="save" ref="saveBtn" variant="tertiary" intent="neutral" size="3xs" pill :right-icon="false" @click="onSave">
        <template #swapLeftIcon><IconBase :icon="iconPlus" :size="15" /></template>{{ t('data.color.save') }}
      </FlatButton>
    </div>
    <ColorSwatchGroup ref="group" :class="styles.swGroup" :aria-labelledby="labelId" @keydown="onKeydown" @move="pick">
      <ColorSwatch
        v-for="(x, i) in list"
        :key="`${x.hex}-${x.a ?? 1}-${i}`"
        ring="ink"
        :name="name"
        :fill="fillOf(x)"
        :checked="i === on()"
        :class="[fresh === i && styles.swNew, nudged === i && styles.nudge]"
        :aria-label="`${x.name ? `${x.name}, ${x.hex}` : x.hex}${save ? `, ${t('data.color.deleteToRemove')}` : ''}`"
        v-bind="tip(x.name ? `${x.name} · ${x.hex}` : x.hex)"
        @click="pick(i)"
      />
    </ColorSwatchGroup>
    <p v-if="list.length === 0" :class="styles.hint">{{ t('data.color.saveEmpty') }}</p>
  </div>
</template>
